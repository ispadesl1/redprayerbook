import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import Animated, { useAnimatedRef } from "react-native-reanimated";
import { router } from "expo-router";
import { VersionSheet, useBibleVersion } from "@/components/bible/VersionSheet";
import { CalendarSheet, PlaceholderSheet, RemindersSheet } from "@/components/settings/SettingsSheets";
import { NameSheet } from "@/components/settings/NameSheet";
import { CapsuleButton, Pill, Switch } from "@/components/ui/capsule";
import { Card, Eyebrow, SavedNote } from "@/components/ui/cards";
import { Icon } from "@/components/ui/Icon";
import { IconRow, RowCard } from "@/components/ui/IconRow";
import { PressableScale } from "@/components/ui/PressableScale";
import { Dialog } from "@/components/ui/Sheet";
import { TextSizeSheet } from "@/components/ui/TextSizeSheet";
import { ScreenScroll, TopBar, VellumScreen, useDockInset } from "@/components/ui/VellumScreen";
import { usePalette } from "@/hooks/usePalette";
import { useAccountPreview, type SignInMethod } from "@/lib/account";
import { announce } from "@/lib/announce";
import { goBackOr } from "@/lib/navigation";
import { fmt12 } from "@/lib/notifications";
import { READ_STEP_MIN, usePrefs } from "@/lib/prefs";
import { getPrayerBySlug } from "@/lib/prayers";
import { CALENDAR_NAMES } from "@/lib/readings";
import { reminderTime, useReminders } from "@/lib/reminders";
import { RULE_IDS } from "@/lib/rules";
import { rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

const PAGES = {
  account: { title: "Account", placeholder: "[Account details will be shown here.]" },
  donation: {
    title: "Donation support",
    body: "Help keep this prayer book open to all.",
    placeholder: "[Ways to give will be shown here. No payment can be made in the app yet.]",
  },
  privacy: {
    title: "Privacy",
    body: "Your private notes and your history are kept on this device.",
    placeholder: "[The privacy policy will be shown here.]",
  },
  terms: { title: "Terms of use", placeholder: "[The terms of use will be shown here.]" },
} as const;

type Page = keyof typeof PAGES;
type Open = Page | "reminders" | "calendar" | "version" | "size" | "name" | "delete";

export default function SettingsScreen() {
  const bottom = useDockInset();
  const method = useAccountPreview((state) => state.method);
  const [open, setOpen] = useState<Open | null>(null);
  const [page, setPage] = useState<Page>("account");
  const [left, setLeft] = useState<string | null>(null);
  const scroll = useAnimatedRef<Animated.ScrollView>();
  const C = usePalette();

  const close = () => setOpen(null);
  const back = () => goBackOr("/you");
  const read = (next: Page) => {
    setPage(next);
    setOpen(next);
  };
  const signIn = (next: SignInMethod) => {
    setLeft(null);
    useAccountPreview.setState({ method: next });
    announce("Showing the signed-in preview");
  };
  const leave = (message: string) => {
    close();
    setLeft(message);
    useAccountPreview.setState({ method: null });
    scroll.current?.scrollTo({ y: 0, animated: false });
    announce(message);
  };

  const prayer = (
    <View key="prayer" style={{ gap: 8 }}>
      <Eyebrow>Prayer and reading</Eyebrow>
      <PrayerAndReading onOpen={setOpen} />
    </View>
  );
  const support = (
    <View key="support" style={{ gap: 8 }}>
      <Eyebrow>Support</Eyebrow>
      <RowCard>
        <IconRow
          icon="heart"
          title="Donation support"
          detail={method ? "[Donation status]" : "Help keep this prayer book open to all"}
          onPress={() => read("donation")}
        />
        <IconRow icon="shield" title="Privacy" onPress={() => read("privacy")} />
        <IconRow icon="document" title="Terms of use" onPress={() => read("terms")} />
      </RowCard>
    </View>
  );

  return (
    <VellumScreen bottom={bottom} gap={8}>
      <TopBar back="You" onBack={back} title="Settings">
        <Pill label="Done" tone="tinted" onPress={back} />
      </TopBar>
      <SavedNote>Changes save as you make them.</SavedNote>
      <ScreenScroll ref={scroll} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
        <Eyebrow>Account</Eyebrow>
        {method ? <AccountCard method={method} onPress={() => read("account")} /> : <SignInCard onSignIn={signIn} left={left} />}
        {method ? [prayer, support] : [support, prayer]}
        {method ? (
          <RowCard>
            <IconRow icon="signOut" title="Sign out" leaves onPress={() => leave("You are signed out of the preview.")} />
            <IconRow icon="trash" title="Delete account" leaves onPress={() => setOpen("delete")} />
          </RowCard>
        ) : null}
        <Text style={[face("italic", 13, C.ink2, 1.4), { textAlign: "center", paddingTop: 2 }]}>
          Your notes and history stay on this device.{"\n"}Version 1.0.0. Sacred words, set like the printed book.
        </Text>
      </ScreenScroll>

      <PlaceholderSheet open={open !== null && open in PAGES} onClose={close} {...PAGES[page]} />
      <RemindersSheet open={open === "reminders"} onClose={close} />
      <CalendarSheet open={open === "calendar"} onClose={close} />
      <VersionSheet open={open === "version"} onClose={close} />
      <TextSizeSheet open={open === "size"} onClose={close} sample={getPrayerBySlug("morning-trisagion")?.text ?? ""} />
      <NameSheet open={open === "name"} onClose={close} />
      <Dialog
        open={open === "delete"}
        onClose={close}
        icon="trash"
        title="Delete this account?"
        body="This removes your account. [What is deleted will be confirmed before launch.]"
        note="The prayer book stays on this device, and so do your private notes and history."
        confirm="Delete account"
        onConfirm={() => leave("The preview account was removed.")}
        cancel="Keep my account"
      />
    </VellumScreen>
  );
}

function SignInCard({ onSignIn, left }: { onSignIn: (method: SignInMethod) => void; left: string | null }) {
  const C = usePalette();
  return (
    <Card style={{ gap: 6, paddingVertical: 11, paddingHorizontal: 13 }}>
      <Text accessibilityRole="header" style={face("semibold", 19, C.ink)}>
        Sign in is optional
      </Text>
      <Text style={face("italic", 14, C.ink2)}>The prayer book, the calendar and Scripture stay open to you without an account.</Text>
      <CapsuleButton label="Continue with Apple" tone="quiet" height={44} size={16} onPress={() => onSignIn("Apple")} />
      <CapsuleButton label="Continue with Google" tone="quiet" height={44} size={16} onPress={() => onSignIn("Google")} />
      <CapsuleButton label="Continue with email" icon="mail" tone="quiet" height={44} size={16} onPress={() => onSignIn("email")} />
      <Text style={[face("italic", 13, C.ink2), { textAlign: "center" }]}>
        {left ? `${left} ` : ""}Sign-in is not connected yet. Each button shows a preview.
      </Text>
    </Card>
  );
}

function AccountCard({ method, onPress }: { method: SignInMethod; onPress: () => void }) {
  const C = usePalette();
  return (
    <>
      <PressableScale
        onPress={onPress}
        accessibilityLabel={`Account name, email, via ${method}. Placeholders.`}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingVertical: 11,
          paddingLeft: 11,
          paddingRight: 13,
          borderRadius: rounded.card,
          borderWidth: 1,
          borderColor: C.rule,
          backgroundColor: C.paper2,
        }}
      >
        <View style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: C.rule2, backgroundColor: C.paper, alignItems: "center", justifyContent: "center" }}>
          <Icon name="person" size={22} color={C.rubric} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text numberOfLines={1} style={face("semibold", 18, C.ink, 1.2)}>
            [Account name]
          </Text>
          <Text numberOfLines={1} style={face("italic", 13, C.ink2, 1.2)}>
            [Email] · via {method}
          </Text>
        </View>
        <Icon name="chevronRight" size={16} color={C.ink2} />
      </PressableScale>
      <Text style={[face("italic", 13, C.ink2), { textAlign: "center" }]}>
        This is a preview. Sign-in is not connected yet, and nothing was sent.
      </Text>
    </>
  );
}

function PrayerAndReading({ onOpen }: { onOpen: (sheet: Open) => void }) {
  const night = usePrefs((state) => state.appearance === "night");
  const setAppearance = usePrefs((state) => state.setAppearance);
  const calendar = usePrefs((state) => state.calendarStyle);
  const readStep = usePrefs((state) => state.readStep);
  const name = usePrefs((state) => state.displayName);
  const version = useBibleVersion();
  const { settings, load } = useReminders();
  useEffect(() => {
    void load();
  }, [load]);

  const times = settings
    ? RULE_IDS.filter((rule) => settings[rule]).map((rule) => {
        const { hour, minute } = reminderTime(settings, rule);
        return fmt12(hour, minute);
      })
    : [];

  return (
    <RowCard>
      <IconRow
        icon="cross"
        title="My prayer rule"
        detail="Morning, midday and evening"
        onPress={() => router.push("/rule?from=settings" as never)}
      />
      <IconRow
        icon="bell"
        title="Prayer reminders"
        detail={settings ? times.join(", ") || "All off" : undefined}
        onPress={() => onOpen("reminders")}
      />
      <IconRow icon="calendar" title="Orthodox calendar" value={CALENDAR_NAMES[calendar]} onPress={() => onOpen("calendar")} />
      <IconRow icon="book" title="Bible translation" value={version.code} onPress={() => onOpen("version")} />
      <IconRow icon="moon" title="Night vellum">
        <Switch value={night} onChange={(on) => setAppearance(on ? "night" : "light")} label="Night vellum" />
      </IconRow>
      <IconRow icon={{ letters: "Aa" }} title="Text size" value={`Size ${readStep - READ_STEP_MIN + 1}`} onPress={() => onOpen("size")} />
      <IconRow icon="person" title="Your name" value={name || "Not set"} onPress={() => onOpen("name")} />
    </RowCard>
  );
}
