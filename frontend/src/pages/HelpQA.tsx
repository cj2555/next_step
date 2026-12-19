import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HelpQA() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-pte-gray-dark">Help (Q&A)</h1>
        <p className="text-pte-gray-medium">Find answers to common questions</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-pte-gray-medium">Common questions about PTE and the platform</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Contact Support</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-pte-gray-medium">Get help from our support team</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
