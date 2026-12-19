import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, Target, Trophy, History, BarChart3, BookOpen, Clock, AlertCircle, Computer } from "lucide-react";
import { TargetSection } from "@/components/TargetSection";

export default function StudyCentre() {
  return (
    <div className="space-y-6 p-6">
      {/* AI Study Tips Section */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Focus on the important questions...</h3>
                <p className="text-sm text-gray-600">AI-powered study recommendations</p>
              </div>
            </div>
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
              View all &gt;
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Target Section */}
      <TargetSection />

    

      {/* Exam Histories Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <History className="w-5 h-5" />
            <span>Exam Histories</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Exam Type</TableHead>
                <TableHead>Overall</TableHead>
                <TableHead>Speaking</TableHead>
                <TableHead>Writing</TableHead>
                <TableHead>Reading</TableHead>
                <TableHead>Listening</TableHead>
                <TableHead>Exam Date</TableHead>
                <TableHead>Operation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  <div className="flex flex-col items-center space-y-2 text-gray-500">
                    <AlertCircle className="w-8 h-8" />
                    <span>No Data</span>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Study Stats Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5" />
                <span>Study Stats</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  <Calendar className="w-3 h-3 mr-1" />
                  Exam Date: 2025-08-19 (0 Day Left)
                </Badge>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Today Practiced:</span>
                  <span className="font-semibold">0</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Total Practiced:</span>
                  <span className="font-semibold">3</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">Practice Days:</span>
                  <span className="font-semibold">2</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Today's Records Section */}
          <Card>
            <CardContent className="p-6">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                  <Computer className="w-8 h-8 text-gray-400" />
                </div>
                <div>
                  <p className="text-gray-600">No record today :(</p>
                  <p className="text-sm text-gray-500">Practice makes perfect!</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* History Records Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5" />
                <span>History Records</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <div>
                      <div className="font-medium text-sm">2025-08-16</div>
                      <div className="text-xs text-gray-500">Read Aloud</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Practiced 1 Qs
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <div>
                      <div className="font-medium text-sm">2025-07-25</div>
                      <div className="text-xs text-gray-500">Multiple Choice</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Practiced 1 Qs
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <div>
                      <div className="font-medium text-sm">2025-07-20</div>
                      <div className="text-xs text-gray-500">Re-tell Lecture</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Practiced 1 Qs
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
