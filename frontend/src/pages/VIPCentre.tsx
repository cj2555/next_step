import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function VIPCentre() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-pte-gray-dark">VIP Centre</h1>
        <p className="text-pte-gray-medium">Premium features and exclusive content</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Premium Features</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-pte-gray-medium">Access exclusive study materials and features</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>One-on-One Tutoring</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-pte-gray-medium">Book private tutoring sessions</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
