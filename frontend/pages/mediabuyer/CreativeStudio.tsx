import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Palette, Sparkles, Library, TestTube2, Plus } from "lucide-react";

export default function CreativeStudio() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Creative Studio</h1>
          <p className="text-muted-foreground">
            Manage, generate, and test your ad creatives.
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Creative
        </Button>
      </div>

      <Tabs defaultValue="generator" className="space-y-6">
        <TabsList>
          <TabsTrigger value="generator">
            <Sparkles className="mr-2 h-4 w-4" />
            AI Generator
          </TabsTrigger>
          <TabsTrigger value="library">
            <Library className="mr-2 h-4 w-4" />
            Asset Library
          </TabsTrigger>
          <TabsTrigger value="performance">
            <Palette className="mr-2 h-4 w-4" />
            Asset Performance
          </TabsTrigger>
          <TabsTrigger value="testing">
            <TestTube2 className="mr-2 h-4 w-4" />
            Creative Testing
          </TabsTrigger>
        </TabsList>

        <TabsContent value="generator">
          <Card>
            <CardHeader>
              <CardTitle>AI Creative Generator</CardTitle>
              <CardDescription>
                Generate ad copy, headlines, and image concepts with AI.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  AI Creative Generator coming soon.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="library">
          <Card>
            <CardHeader>
              <CardTitle>Brand Asset Library</CardTitle>
              <CardDescription>
                Manage your brand logos, images, and other creative assets.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Library className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Asset Library coming soon.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance">
          <Card>
            <CardHeader>
              <CardTitle>Asset Performance Tracker</CardTitle>
              <CardDescription>
                Analyze the performance of individual creative assets.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Palette className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Asset Performance Tracker coming soon.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="testing">
          <Card>
            <CardHeader>
              <CardTitle>Creative Testing Tools</CardTitle>
              <CardDescription>
                Set up and manage A/B tests for your ad creatives.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <TestTube2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Creative Testing Tools coming soon.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
