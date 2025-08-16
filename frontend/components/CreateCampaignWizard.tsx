import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import backend from "~backend/client";
import type { CampaignPlatform } from "~backend/campaigns/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Sparkles, Edit, Wand2, ArrowLeft, Loader2, CheckCircle } from "lucide-react";

interface CreateCampaignWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

type CampaignType = 'automated' | 'manual' | 'assisted';

interface CampaignData {
  name: string;
  platform: CampaignPlatform | "";
  budget: string;
  startDate: string;
  endDate: string;
  targetAudience: any;
  goal: string;
  audienceDescription: string;
}

const initialCampaignData: CampaignData = {
  name: "",
  platform: "",
  budget: "",
  startDate: "",
  endDate: "",
  targetAudience: {},
  goal: "",
  audienceDescription: "",
};

export default function CreateCampaignWizard({ open, onOpenChange, onSuccess }: CreateCampaignWizardProps) {
  const [step, setStep] = useState(1);
  const [campaignType, setCampaignType] = useState<CampaignType | null>(null);
  const [campaignData, setCampaignData] = useState<CampaignData>(initialCampaignData);
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: backend.campaigns.create,
    onSuccess: () => {
      toast({
        title: "Campaign Launched!",
        description: "Your new campaign is live.",
        action: <CheckCircle className="h-5 w-5 text-green-500" />,
      });
      handleClose();
      onSuccess();
    },
    onError: (error) => {
      console.error("Failed to create campaign:", error);
      toast({
        title: "Error",
        description: "Failed to create campaign. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    setStep(1);
    setCampaignType(null);
    setCampaignData(initialCampaignData);
    onOpenChange(false);
  };

  const handleSelectType = (type: CampaignType) => {
    setCampaignType(type);
    setStep(2);
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      setCampaignType(null);
      setCampaignData(initialCampaignData);
    } else if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = () => {
    const budgetNum = parseFloat(campaignData.budget);
    if (isNaN(budgetNum) || budgetNum <= 0) {
      toast({
        title: "Invalid budget",
        description: "Please enter a valid budget amount.",
        variant: "destructive",
      });
      return;
    }

    createMutation.mutate({
      name: campaignData.name,
      platform: campaignData.platform as CampaignPlatform,
      budget: budgetNum,
      startDate: new Date(campaignData.startDate),
      endDate: campaignData.endDate ? new Date(campaignData.endDate) : undefined,
      targetAudience: campaignData.targetAudience,
    });
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return <Step1 onSelect={handleSelectType} />;
      case 2:
        switch (campaignType) {
          case 'automated':
            return <Step2Automated onNext={(data) => { setCampaignData(data); setStep(3); }} />;
          case 'manual':
            return <Step2Manual onNext={() => setStep(3)} campaignData={campaignData} setCampaignData={setCampaignData} />;
          case 'assisted':
            return <Step2Assisted onNext={() => setStep(3)} campaignData={campaignData} setCampaignData={setCampaignData} />;
          default:
            return null;
        }
      case 3:
        return <Step3Review campaignData={campaignData} onSubmit={handleSubmit} isLoading={createMutation.isPending} />;
      default:
        return <Step1 onSelect={handleSelectType} />;
    }
  };

  const getDialogDescription = () => {
    if (step === 1) return "Choose how you want to create your new campaign.";
    if (step === 2 && campaignType === 'automated') return "Provide your goals and let AI do the heavy lifting.";
    if (step === 2 && campaignType === 'manual') return "Fill in the campaign details manually.";
    if (step === 2 && campaignType === 'assisted') return "Get AI suggestions as you fill out the campaign details.";
    if (step === 3) return "Review your campaign details before launching.";
    return "Create a new advertising campaign.";
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          {step > 1 && (
            <Button variant="ghost" size="sm" onClick={handleBack} className="absolute left-4 top-4 h-8 w-8 p-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <DialogTitle className="text-center">Create New Campaign</DialogTitle>
          <DialogDescription className="text-center">
            {getDialogDescription()}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {renderStepContent()}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Step 1: Select Campaign Type
const Step1 = ({ onSelect }: { onSelect: (type: CampaignType) => void }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    <Card onClick={() => onSelect('automated')} className="cursor-pointer hover:shadow-lg hover:border-purple-500 transition-all">
      <CardHeader className="items-center text-center">
        <Sparkles className="h-8 w-8 text-purple-500 mb-2" />
        <CardTitle>Automated AI Campaign</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground text-center">
          Let AI create a complete campaign for you based on your goals. Best for quick launches.
        </p>
      </CardContent>
    </Card>
    <Card onClick={() => onSelect('assisted')} className="cursor-pointer hover:shadow-lg hover:border-blue-500 transition-all">
      <CardHeader className="items-center text-center">
        <Wand2 className="h-8 w-8 text-blue-500 mb-2" />
        <CardTitle>AI-Assisted Campaign</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground text-center">
          Manually create a campaign with AI suggestions for names, copy, and targeting.
        </p>
      </CardContent>
    </Card>
    <Card onClick={() => onSelect('manual')} className="cursor-pointer hover:shadow-lg hover:border-gray-500 transition-all">
      <CardHeader className="items-center text-center">
        <Edit className="h-8 w-8 text-gray-500 mb-2" />
        <CardTitle>Manual Campaign</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground text-center">
          You're in full control. Set up every detail of your campaign from scratch.
        </p>
      </CardContent>
    </Card>
  </div>
);

// Step 2: Automated
const Step2Automated = ({ onNext }: { onNext: (data: CampaignData) => void }) => {
  const [formData, setFormData] = useState({ goal: "", audienceDescription: "", budget: "", platform: "" as CampaignPlatform | "" });
  const { toast } = useToast();
  const generateMutation = useMutation({
    mutationFn: backend.ai.generateCampaign,
    onSuccess: (data) => {
      const newCampaignData: CampaignData = {
        name: data.name,
        platform: formData.platform as CampaignPlatform,
        budget: formData.budget,
        startDate: new Date().toISOString().split('T')[0],
        endDate: "",
        targetAudience: data.targetAudience,
        goal: formData.goal,
        audienceDescription: formData.audienceDescription,
      };
      onNext(newCampaignData);
    },
    onError: (error) => {
      console.error("Failed to generate campaign:", error);
      toast({ title: "Error", description: "Failed to generate campaign with AI.", variant: "destructive" });
    },
  });

  const handleSubmit = () => {
    if (!formData.goal || !formData.audienceDescription || !formData.budget || !formData.platform) {
      toast({ title: "Missing fields", description: "Please fill in all fields.", variant: "destructive" });
      return;
    }
    generateMutation.mutate({
      goal: formData.goal,
      audienceDescription: formData.audienceDescription,
      budget: parseFloat(formData.budget),
      platform: formData.platform as CampaignPlatform,
    });
  };

  return (
    <div className="space-y-4 max-w-lg mx-auto">
      <div className="space-y-2">
        <Label htmlFor="goal">Campaign Goal</Label>
        <Input id="goal" placeholder="e.g., Increase Q4 Sales" value={formData.goal} onChange={(e) => setFormData({ ...formData, goal: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="audience">Target Audience</Label>
        <Textarea id="audience" placeholder="Describe your ideal customer, e.g., 'Tech-savvy millennials in California interested in sustainable products'" value={formData.audienceDescription} onChange={(e) => setFormData({ ...formData, audienceDescription: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="budget">Budget ($)</Label>
          <Input id="budget" type="number" placeholder="5000" value={formData.budget} onChange={(e) => setFormData({ ...formData, budget: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="platform">Platform</Label>
          <Select value={formData.platform} onValueChange={(value) => setFormData({ ...formData, platform: value as CampaignPlatform })}>
            <SelectTrigger><SelectValue placeholder="Select platform" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="facebook">Facebook</SelectItem>
              <SelectItem value="google">Google</SelectItem>
              <SelectItem value="tiktok">TikTok</SelectItem>
              <SelectItem value="snapchat">Snapchat</SelectItem>
              <SelectItem value="linkedin">LinkedIn</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <Button onClick={handleSubmit} disabled={generateMutation.isPending} className="w-full">
        {generateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
        Generate Campaign & Review
      </Button>
    </div>
  );
};

// Step 2: Manual / Assisted
const ManualForm = ({ campaignData, setCampaignData, isAssisted }: { campaignData: CampaignData, setCampaignData: (data: CampaignData) => void, isAssisted: boolean }) => {
  const { toast } = useToast();
  const handleSuggestName = () => {
    toast({ title: "AI Suggestion", description: "Suggested Name: 'Q4 Tech Launch Blitz'" });
    setCampaignData({ ...campaignData, name: "Q4 Tech Launch Blitz" });
  };

  return (
    <div className="space-y-4 max-w-lg mx-auto">
      <div className="space-y-2">
        <Label htmlFor="name">Campaign Name *</Label>
        <div className="flex gap-2">
          <Input id="name" value={campaignData.name} onChange={(e) => setCampaignData({ ...campaignData, name: e.target.value })} placeholder="Enter campaign name" required />
          {isAssisted && <Button type="button" variant="outline" onClick={handleSuggestName}><Sparkles className="h-4 w-4" /></Button>}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="platform">Platform *</Label>
        <Select value={campaignData.platform} onValueChange={(value) => setCampaignData({ ...campaignData, platform: value as CampaignPlatform })}>
          <SelectTrigger><SelectValue placeholder="Select platform" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="facebook">Facebook</SelectItem>
            <SelectItem value="google">Google</SelectItem>
            <SelectItem value="tiktok">TikTok</SelectItem>
            <SelectItem value="snapchat">Snapchat</SelectItem>
            <SelectItem value="linkedin">LinkedIn</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="budget">Budget ($) *</Label>
        <Input id="budget" type="number" step="0.01" min="0" value={campaignData.budget} onChange={(e) => setCampaignData({ ...campaignData, budget: e.target.value })} placeholder="0.00" required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDate">Start Date *</Label>
          <Input id="startDate" type="date" value={campaignData.startDate} onChange={(e) => setCampaignData({ ...campaignData, startDate: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate">End Date</Label>
          <Input id="endDate" type="date" value={campaignData.endDate} onChange={(e) => setCampaignData({ ...campaignData, endDate: e.target.value })} min={campaignData.startDate} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="targetAudience">Target Audience (JSON)</Label>
        <div className="flex gap-2">
          <Textarea id="targetAudience" value={JSON.stringify(campaignData.targetAudience, null, 2)} onChange={(e) => {
            try {
              setCampaignData({ ...campaignData, targetAudience: JSON.parse(e.target.value) });
            } catch (err) {
              // Ignore parse errors while typing
            }
          }} placeholder='{ "age": "25-45", "location": "USA" }' rows={4} />
          {isAssisted && <Button type="button" variant="outline" onClick={() => toast({ title: "AI Suggestion", description: "Audience suggestions would appear here." })}><Sparkles className="h-4 w-4" /></Button>}
        </div>
      </div>
    </div>
  );
};

const Step2Manual = ({ onNext, campaignData, setCampaignData }: { onNext: () => void, campaignData: CampaignData, setCampaignData: (data: CampaignData) => void }) => (
  <div>
    <ManualForm campaignData={campaignData} setCampaignData={setCampaignData} isAssisted={false} />
    <DialogFooter className="mt-6">
      <Button onClick={onNext} className="w-full">Next: Review Campaign</Button>
    </DialogFooter>
  </div>
);

const Step2Assisted = ({ onNext, campaignData, setCampaignData }: { onNext: () => void, campaignData: CampaignData, setCampaignData: (data: CampaignData) => void }) => (
  <div>
    <ManualForm campaignData={campaignData} setCampaignData={setCampaignData} isAssisted={true} />
    <DialogFooter className="mt-6">
      <Button onClick={onNext} className="w-full">Next: Review Campaign</Button>
    </DialogFooter>
  </div>
);

// Step 3: Review
const Step3Review = ({ campaignData, onSubmit, isLoading }: { campaignData: CampaignData, onSubmit: () => void, isLoading: boolean }) => (
  <div className="space-y-6">
    <Card>
      <CardHeader>
        <CardTitle>Review Campaign Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between"><span className="text-muted-foreground">Name:</span> <span className="font-medium">{campaignData.name}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Platform:</span> <span className="font-medium capitalize">{campaignData.platform}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Budget:</span> <span className="font-medium">${parseFloat(campaignData.budget).toLocaleString()}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Start Date:</span> <span className="font-medium">{new Date(campaignData.startDate).toLocaleDateString()}</span></div>
        {campaignData.endDate && <div className="flex justify-between"><span className="text-muted-foreground">End Date:</span> <span className="font-medium">{new Date(campaignData.endDate).toLocaleDateString()}</span></div>}
        <div>
          <p className="text-muted-foreground">Target Audience:</p>
          <pre className="mt-1 p-2 bg-gray-100 rounded text-xs"><code>{JSON.stringify(campaignData.targetAudience, null, 2)}</code></pre>
        </div>
      </CardContent>
    </Card>
    <DialogFooter>
      <Button onClick={onSubmit} disabled={isLoading} className="w-full">
        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
        Launch Campaign
      </Button>
    </DialogFooter>
  </div>
);
