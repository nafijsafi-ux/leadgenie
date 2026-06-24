import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Logo } from "@/components/logo";
import { useCreateLead, useGetSettings } from "@workspace/api-client-react";
import { toast } from "sonner";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email required"),
  company: z.string().optional(),
  website: z.string().optional(),
  service_needed: z.string().min(1, "Please select a service"),
  budget_range: z.string().min(1, "Please select a budget"),
  timeline: z.string().min(1, "Please select a timeline"),
  project_description: z.string().refine(
    (val) => val.trim().split(/\s+/).filter(Boolean).length >= 300,
    { message: "Please describe your project in at least 300 words" }
  ),
  how_did_you_hear: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const requiredFields: (keyof FormValues)[] = ["name", "email", "service_needed", "budget_range", "timeline", "project_description"];

export default function PublicForm() {
  const [, setLocation] = useLocation();
  const { data: settings } = useGetSettings();
  const createLead = useCreateLead();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", company: "", website: "", service_needed: "", budget_range: "", timeline: "", project_description: "", how_did_you_hear: "" },
  });

  const watched = form.watch(requiredFields);
  const progress = useMemo(() => {
    const filled = requiredFields.filter((f, i) => {
      const val = watched[i];
      return typeof val === "string" && val.trim().length > 0;
    }).length;
    return Math.round((filled / requiredFields.length) * 100);
  }, [watched]);

  async function onSubmit(data: FormValues) {
    try {
      await createLead.mutateAsync({ data: {
        name: data.name,
        email: data.email,
        company: data.company || "",
        website: data.website || "",
        service_needed: data.service_needed,
        budget_range: data.budget_range,
        timeline: data.timeline,
        project_description: data.project_description,
        how_did_you_hear: data.how_did_you_hear || "",
      }});
      setLocation("/form/thank-you");
    } catch {
      toast.error("Failed to submit. Please try again.");
    }
  }

  const formTitle = settings?.custom_form_title || "Work With Me";
  const formDesc = settings?.custom_form_description || "Tell me about your project and I'll get back to you within 24 hours.";

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Progress bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-border z-50">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${progress}%` }}
          data-testid="form-progress-bar"
        />
      </div>

      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <div className="flex justify-center mb-6">
            <Logo size="lg" />
          </div>
          <h1 className="text-3xl font-black mb-3">{formTitle}</h1>
          <p className="text-muted-foreground">{formDesc}</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name <span className="text-rose-400">*</span></FormLabel>
                    <FormControl><Input placeholder="John Smith" data-testid="input-name" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address <span className="text-rose-400">*</span></FormLabel>
                    <FormControl><Input type="email" placeholder="john@company.com" data-testid="input-email" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <FormField control={form.control} name="company" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company / Business Name</FormLabel>
                    <FormControl><Input placeholder="Acme Inc." data-testid="input-company" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="website" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website URL</FormLabel>
                    <FormControl><Input placeholder="https://yourwebsite.com" data-testid="input-website" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="service_needed" render={({ field }) => (
                <FormItem>
                  <FormLabel>What service do you need? <span className="text-rose-400">*</span></FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-service">
                        <SelectValue placeholder="Select a service..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {["Web Development","AI Automation","Mobile App","UI/UX Design","Chatbot Development","n8n Workflow","Make.com Automation","Other"].map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid sm:grid-cols-2 gap-6">
                <FormField control={form.control} name="budget_range" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Budget Range <span className="text-rose-400">*</span></FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-budget">
                          <SelectValue placeholder="Select budget..." />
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
                <FormField control={form.control} name="timeline" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Timeline <span className="text-rose-400">*</span></FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-timeline">
                          <SelectValue placeholder="Select timeline..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {["ASAP","Within 1 month","1-3 months","3-6 months","Flexible"].map(t => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="project_description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Tell me about your project <span className="text-rose-400">*</span></FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe what you need, your goals, and any specific requirements..."
                      rows={10}
                      data-testid="textarea-description"
                      {...field}
                    />
                  </FormControl>
                  <div className="flex justify-between items-center">
                    <FormMessage />
                    <span className={`text-xs ${(field.value?.trim().split(/\s+/).filter(Boolean).length ?? 0) >= 300 ? "text-primary" : "text-muted-foreground"}`}>
                      {field.value?.trim().split(/\s+/).filter(Boolean).length ?? 0} / 300 words
                    </span>
                  </div>
                </FormItem>
              )} />

              <FormField control={form.control} name="how_did_you_hear" render={({ field }) => (
                <FormItem>
                  <FormLabel>How did you hear about me?</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-source">
                        <SelectValue placeholder="Select source..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {["LinkedIn","Fiverr","Upwork","Google","Referral","Other"].map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <button
                type="submit"
                disabled={createLead.isPending}
                className="w-full py-3 px-6 rounded-xl bg-primary text-primary-foreground font-bold text-base hover:opacity-90 transition-opacity disabled:opacity-60"
                data-testid="button-submit"
              >
                {createLead.isPending ? "Submitting..." : "Submit My Project Brief"}
              </button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
