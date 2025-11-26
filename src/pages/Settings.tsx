import { ChangeEvent, KeyboardEvent, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import Header from "@/components/Header";
import { Check, Pencil, Trash, Code, Mail, Map, Cloud, Users, ChevronDown, ChevronUp } from "lucide-react";

import defaultLogo from "@/assets/Company.png";
import { ThemeToggle } from "@/samples/ToggleTheme";
import AdminLayout from "@/layout/pages/AdminMainLayout";

// Helper component for collapsible sections (great for reducing visual noise)
const CollapsibleSettingSection = ({ title, icon: Icon, children, defaultOpen = false, onSubmit }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  // Note: onSubmit in this design is handled by the overall Save button conceptually,
  // but we keep the form structure for standard HTML behavior.
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
        onSubmit(e);
    }
  };

  return (
    <Card className="border-t-4 border-primary/50">
      <div 
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <h2 className="text-xl font-bold flex items-center space-x-3">
          <Icon className="w-6 h-6 text-primary" />
          <span>{title}</span>
        </h2>
        {isOpen ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
      </div>
      
      <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <Separator />
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {children}
          {/* Action button inside the collapsible section, more focused */}
          <Button type="submit">Save {title.split(' ')[0]} Settings</Button>
        </form>
      </div>
    </Card>
  );
};

// --- Main Settings Component ---

const Settings = () => {
  // Existing state from the original file
  const [devMode, setDevMode] = useState(false);
  const [smtpSettings, setSmtpSettings] = useState({ host: "", port: "", username: "", password: "" });
  const [mapboxToken, setMapboxToken] = useState("");
  const [s3Settings, setS3Settings] = useState({ accessToken: "", secretKey: "" }); 
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [companyName, setCompanyName] = useState<string>("Company Name");
  const [tempCompanyName, setTempCompanyName] = useState<string>(companyName);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Handlers (kept for functionality)
  const handleCompanyNameChange = (event: ChangeEvent<HTMLInputElement>) => { setTempCompanyName(event.target.value); };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => { if (event.key === "Enter") toggleEditing(); };
  const toggleEditing = () => {
    if (isEditing) {
      if (tempCompanyName.trim() === "") { setTempCompanyName(companyName); } 
      else { setCompanyName(tempCompanyName); }
    }
    setIsEditing(!isEditing);
    // You might want to trigger a save action here or rely on the master save button
  };
  const handleThumbnailChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = () => setThumbnailPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };
  const handleDelete = () => { setThumbnailPreview(null); };
  const handleEditClick = () => { fileInputRef.current?.click(); };
  const handleDevModeToggle = (checked: boolean) => {
    setDevMode(checked);
    toast.success(`Development mode ${checked ? "enabled" : "disabled"}`);
  };
  const handleSmtpSubmit = (e: React.FormEvent) => { e.preventDefault(); toast.success("SMTP settings saved successfully"); };
  const handleMapboxSubmit = (e: React.FormEvent) => { e.preventDefault(); toast.success("Mapbox API token saved successfully"); };
  const handleS3Submit = (e: React.FormEvent) => { e.preventDefault(); toast.success("AWS-S3 Configuration saved successfully"); };
  
  // Conceptual master save function if we move away from form submits
  const handleMasterSave = () => {
      // Logic to submit all changes at once
      toast.info("Attempting to save all configurations...");
      // ... API calls here ...
      toast.success("All settings saved successfully!");
  };

  return (
    <AdminLayout>
          {/* Main Content Area: Focused on Vertical Scroll */}
          <div className="flex-1 p-4 md:p-8  mx-auto w-full">
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">
              Configuration Dashboard
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
                Manage your company profile, system settings, and external integrations.
            </p>

            {/* General Settings Card */}
            <Card className="p-6 mb-8 space-y-6">
                <h2 className="text-2xl font-bold flex items-center gap-2 text-primary">
                    <Users className="w-6 h-6"/> General & Company Profile
                </h2>
                <Separator />
                
                {/* Logo and Name Section */}
                <div className="flex flex-col sm:flex-row items-start gap-6">
                    {/* 1. Logo Upload */}
                    <div className="w-full sm:w-auto flex items-center gap-4">
                        <div
                            className={`relative w-24 h-24 flex-shrink-0 rounded-full overflow-hidden border-4 border-ring/10 bg-muted/50`}
                        >
                            <img
                                src={thumbnailPreview || defaultLogo}
                                alt="Company logo preview"
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 flex gap-2 items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition duration-300">
                                <button onClick={handleEditClick} className="hover:bg-primary/80 hover:text-white text-white p-2 rounded-full transition" title="Change Logo">
                                    <Pencil className="w-4 h-4" />
                                </button>
                                {thumbnailPreview && (
                                    <button className="hover:bg-red-500 p-2 rounded-full transition" onClick={handleDelete} title="Remove Logo">
                                        <Trash className="w-4 h-4 text-white" />
                                    </button>
                                )}
                            </div>
                            <Input type="file" accept="image/*" onChange={handleThumbnailChange} className="hidden" ref={fileInputRef} />
                        </div>

                        {/* Company Name */}
                        <div className="flex-1 min-w-0">
                            <Label htmlFor="company-name" className="text-sm">Company Name</Label>
                            <div className="flex items-center space-x-2">
                                {isEditing ? (
                                    <Input
                                        id="company-name"
                                        type="text"
                                        value={tempCompanyName}
                                        onKeyDown={handleKeyDown}
                                        onChange={handleCompanyNameChange}
                                        className="flex-1"
                                        autoFocus
                                    />
                                ) : (
                                    <p className="text-xl font-semibold truncate flex-1">{companyName}</p>
                                )}
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={toggleEditing}
                                    aria-label={isEditing ? "Save Name" : "Edit Name"}
                                >
                                    {isEditing ? (
                                        <Check className="w-5 h-5 text-green-500" />
                                    ) : (
                                        <Pencil className="w-4 h-4 text-muted-foreground" />
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
                
                <Separator />

                {/* System Toggles */}
                <h3 className="text-xl font-semibold pt-2">Application Preferences</h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                            <Code className="w-5 h-5 text-indigo-500" />
                            <div>
                                <h4 className="font-semibold">Development Mode</h4>
                                <p className="text-sm text-muted-foreground">Enable debugging features and development tools.</p>
                            </div>
                        </div>
                        <Switch checked={devMode} onCheckedChange={handleDevModeToggle} aria-label="Toggle development mode" />
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                            <Users className="w-5 h-5 text-teal-500" />
                            <div>
                                <h4 className="font-semibold">Interface Theme</h4>
                                <p className="text-sm text-muted-foreground">Toggle between light and dark mode for the application interface.</p>
                            </div>
                        </div>
                        <ThemeToggle />
                    </div>
                </div>
            </Card>

            {/* External Integrations (Collapsible Sections) */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold pt-4 pb-2 border-b">External Services Configuration</h2>

                {/* SMTP Configuration */}
                <CollapsibleSettingSection
                    title="SMTP Email Configuration"
                    icon={Mail}
                    onSubmit={handleSmtpSubmit}
                >
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="smtp-host">Host</Label>
                            <Input id="smtp-host" placeholder="smtp.example.com" value={smtpSettings.host} onChange={(e) => setSmtpSettings({ ...smtpSettings, host: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="smtp-port">Port</Label>
                            <Input id="smtp-port" placeholder="587" value={smtpSettings.port} onChange={(e) => setSmtpSettings({ ...smtpSettings, port: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="smtp-username">Username</Label>
                            <Input id="smtp-username" placeholder="username@example.com" value={smtpSettings.username} onChange={(e) => setSmtpSettings({ ...smtpSettings, username: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="smtp-password">Password</Label>
                            <Input id="smtp-password" type="password" value={smtpSettings.password} onChange={(e) => setSmtpSettings({ ...smtpSettings, password: e.target.value })} />
                        </div>
                    </div>
                </CollapsibleSettingSection>

                {/* Mapbox Configuration */}
                <CollapsibleSettingSection
                    title="Mapbox Geolocation Service"
                    icon={Map}
                    onSubmit={handleMapboxSubmit}
                >
                    <div className="space-y-2">
                        <Label htmlFor="mapbox-token">Mapbox API Token</Label>
                        <Input id="mapbox-token" placeholder="Enter your Mapbox API token" type="password" value={mapboxToken} onChange={(e) => setMapboxToken(e.target.value)} />
                    </div>
                </CollapsibleSettingSection>

                {/* AWS-S3 Configuration */}
                <CollapsibleSettingSection
                    title="AWS S3 Cloud Storage"
                    icon={Cloud}
                    onSubmit={handleS3Submit}
                >
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="access-token">S3 Access Token</Label>
                            <Input id="access-token" placeholder="Enter your AWS S3 Access token" type="password" value={s3Settings.accessToken} onChange={(e) => setS3Settings({ ...s3Settings, accessToken: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="secret-key">Secret Key</Label>
                            <Input id="secret-key" placeholder="Enter your Secret Key" type="password" value={s3Settings.secretKey} onChange={(e) => setS3Settings({ ...s3Settings, secretKey: e.target.value })} />
                        </div>
                    </div>
                </CollapsibleSettingSection>
            </div>
            
            {/* Conceptual Footer Action Button */}
            {/* This button could stick to the bottom of the viewport in a real application */}
            <div className="mt-10 pt-6 border-t flex justify-end">
                <Button size="lg" onClick={handleMasterSave}>Save All Changes</Button>
            </div>
          </div>
        </AdminLayout>
  );
};

export default Settings;