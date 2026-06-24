import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { PrivateHeader } from "@/components/private-header";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetSettings, useSaveSettings, useTestTelegram,
  getGetSettingsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type SettingsForm = {
  owner_name: string;
  service_types: string;
  min_budget: string;
  ideal_client_description: string;
  custom_form_title: string;
  custom_form_description: string;
  telegram_bot_token: string;
  telegram_chat_id: string;
};

export default function Settings() {
  const qc = useQueryClient();
  const { data: settings, isLoading } = useGetSettings();
  const saveSettings = useSaveSettings();
  const testTelegram = useTestTelegram();

  const form = useForm<SettingsForm>({
    defaultValues: {
      owner_name: "", service_types: "", min_budget: "",
      ideal_client_description: "", custom_form_title: "Work With Me",
      custom_form_description: "", telegram_bot_token: "", telegram_chat_id: "",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        owner_name: settings.owner_name || "",
        service_types: settings.service_types || "",
        min_budget: settings.min_budget || "",
        ideal_client_description: settings.ideal_client_description || "",
        custom_form_title: settings.custom_form_title || "Work With Me",
        custom_form_description: settings.custom_form_description || "",
        telegram_bot_token: settings.telegram_bot_token || "",
        telegram_chat_id: settings.telegram_chat_id || "",
      });
    }
  }, [settings, form]);

  async function onSubmitProfile(data: SettingsForm) {
    await saveSettings.mutateAsync({ data });
    qc.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
    toast.success("Settings saved!");
  }

  async function handleTestTelegram() {
    try {
      await testTelegram.mutateAsync();
      toast.success("Test notification sent! Check your Telegram.");
    } catch {
      toast.error("Failed to send test. Check your bot token and chat ID.");
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <PrivateHeader />
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
          <Skeleton className="h-12 w-48" />
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-60 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PrivateHeader />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-black">Settings</h1>
          <p className="text-muted-foreground mt-1">Configure your profile and notifications.</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmitProfile)} className="space-y-6">
            {/* Profile Section */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-xl font-bold mb-6">Your Profile</h2>
              <div className="space-y-5">
                <FormField control={form.control} name="owner_name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Owner Name</FormLabel>
                    <FormControl><Input placeholder="Your name" data-testid="input-owner-name" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="service_types" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Services You Offer</FormLabel>
                    <FormControl><Input placeholder="Web Development, AI Automation, Mobile Apps..." data-testid="input-service-types" {...field} /></FormControl>
                    <p className="text-xs text-muted-foreground mt-1">Comma-separated list of your services</p>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="min_budget" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Minimum Budget You Accept</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-min-budget">
                          <SelectValue placeholder="Select minimum budget..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {["Under $500","$500-$1000","$1000-$3000","$3000-$5000","$5000-$10000","$10000+"].map(b => (
                          <SelectItem key={b} value={b}>{b}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="ideal_client_description" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ideal Client Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe your ideal client — industry, project type, budget range, communication style..."
                        rows={4}
                        data-testid="textarea-ideal-client"
                        {...field}
                      />
                    </FormControl>
                    <p className="text-xs text-muted-foreground mt-1">This is injected into the AI prompt to customize scoring</p>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="custom_form_title" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Custom Form Title</FormLabel>
                    <FormControl><Input placeholder="Work With Me" data-testid="input-form-title" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="custom_form_description" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Custom Form Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Tell potential clients what to expect..." rows={3} data-testid="textarea-form-desc" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>

            {/* Notifications Section */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-xl font-bold mb-2">Notifications</h2>
              <p className="text-sm text-muted-foreground mb-6">Get notified via Telegram when hot leads arrive.</p>
              <div className="space-y-5">
                <FormField control={form.control} name="telegram_bot_token" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telegram Bot Token</FormLabel>
                    <FormControl><Input type="password" placeholder="1234567890:ABCdefGHIjklMNOpqrSTUvwxyz..." data-testid="input-telegram-token" {...field} /></FormControl>
                    <p className="text-xs text-muted-foreground mt-1">
                      Get a token from <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">@BotFather on Telegram</a>
                    </p>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="telegram_chat_id" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telegram Chat ID</FormLabel>
                    <FormControl><Input placeholder="-1001234567890" data-testid="input-telegram-chat-id" {...field} /></FormControl>
                    <p className="text-xs text-muted-foreground mt-1">
                      Send a message to your bot, then visit: <code className="text-primary">https://api.telegram.org/bot&lt;TOKEN&gt;/getUpdates</code>
                    </p>
                    <FormMessage />
                  </FormItem>
                )} />

                <button
                  type="button"
                  onClick={handleTestTelegram}
                  disabled={testTelegram.isPending}
                  className="w-full py-2.5 rounded-lg border border-border bg-secondary text-sm font-medium hover:border-primary/30 transition-colors disabled:opacity-60"
                  data-testid="button-test-telegram"
                >
                  {testTelegram.isPending ? "Sending..." : "Send Test Notification"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={saveSettings.isPending}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 transition-opacity disabled:opacity-60"
              data-testid="button-save-settings"
            >
              {saveSettings.isPending ? "Saving..." : "Save Settings"}
            </button>
          </form>
        </Form>
      </main>
    </div>
  );
}
