import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ContactUs() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-pte-gray-dark">Contact Us</h1>
        <p className="text-pte-gray-medium">Get in touch with our team</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Email Support</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-pte-gray-medium">support@nextsteppte.com</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Phone Support</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-pte-gray-medium">+1 (555) 123-4567</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Live Chat</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-pte-gray-medium">Available 24/7 for instant support</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
