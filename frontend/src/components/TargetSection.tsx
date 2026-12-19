import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, CheckCircle2, Settings, Calendar } from "lucide-react";
import { apiClient } from "@/utils/apiClient";
import { SetTargetDialog } from "./SetTargetDialog";

interface TargetTracker {
  id: number;
  exam_date: string;
  overall_target: number;
  speaking_target: number;
  writing_target: number;
  reading_target: number;
  listening_target: number;
  overall_current: number;
  speaking_current: number;
  writing_current: number;
  reading_current: number;
  listening_current: number;
  is_active: boolean;
}

interface TargetSectionProps {
  showSetTargetButton?: boolean;
}

export const TargetSection = ({ showSetTargetButton = true }: TargetSectionProps) => {
  const [targetTracker, setTargetTracker] = useState<TargetTracker | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSetTargetDialog, setShowSetTargetDialog] = useState(false);

  useEffect(() => {
    fetchTargetTracker();
  }, []);

  const fetchTargetTracker = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<{ data: TargetTracker }>('/target-tracker');
      if (response.data && response.data.data) {
        setTargetTracker(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching target tracker:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSetTarget = () => {
    setShowSetTargetDialog(true);
  };

  const handleTargetSet = () => {
    fetchTargetTracker();
  };

  const calculateDaysLeft = (examDate: string) => {
    const today = new Date();
    const exam = new Date(examDate);
    const diffTime = exam.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const getScores = () => {
    const data = trackerData;
    
    return [
      { 
        label: "Overall", 
        score: data.overall_current, 
        target: data.overall_target, 
        remaining: data.overall_target - data.overall_current,
        completed: data.overall_current >= data.overall_target 
      },
      { 
        label: "Speaking", 
        score: data.speaking_current, 
        target: data.speaking_target, 
        remaining: data.speaking_target - data.speaking_current,
        completed: data.speaking_current >= data.speaking_target 
      },
      { 
        label: "Writing", 
        score: data.writing_current, 
        target: data.writing_target, 
        remaining: data.writing_target - data.writing_current,
        completed: data.writing_current >= data.writing_target 
      },
      { 
        label: "Reading", 
        score: data.reading_current, 
        target: data.reading_target, 
        remaining: data.reading_target - data.reading_current,
        completed: data.reading_current >= data.reading_target 
      },
      { 
        label: "Listening", 
        score: data.listening_current, 
        target: data.listening_target, 
        remaining: data.listening_target - data.listening_current,
        completed: data.listening_current >= data.listening_target 
      },
    ];
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Use default values if no target tracker exists
  const defaultTargetTracker = {
    id: 0,
    exam_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
    overall_target: 90,
    speaking_target: 25,
    writing_target: 25,
    reading_target: 25,
    listening_target: 25,
    overall_current: 0,
    speaking_current: 0,
    writing_current: 0,
    reading_current: 0,
    listening_current: 0,
    is_active: false,
  };

  const trackerData = targetTracker || defaultTargetTracker;

  const scores = getScores();
  const totalRemaining = scores.reduce((sum, item) => sum + item.remaining, 0);
  const completedCount = scores.filter(item => item.completed).length;
  const daysLeft = calculateDaysLeft(trackerData.exam_date);

  return (
    <Card>
      <CardContent className="p-4">
        <div className="space-y-2">
          {/* Header Section */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4 text-pte-teal" />
              <h2 className="text-base font-semibold text-pte-gray-dark">Target Tracker</h2>
            </div>
            <div className="flex items-center space-x-2">
              <div className="text-right">
                <p className="text-xs text-pte-gray-medium">Exam Date: {trackerData.exam_date}</p>
                <span className="inline-block bg-[#04656D] text-white px-2 py-0.5 rounded-full text-xs font-medium shadow-sm">
                  {daysLeft} Days Left
                </span>
              </div>
              {showSetTargetButton && (
                <Button 
                  onClick={handleSetTarget} 
                  variant="outline" 
                  size="sm"
                  className="border-[#04656D] text-[#04656D] hover:bg-[#04656D] hover:text-white"
                >
                  <Settings className="h-3 w-3 mr-1" />
                  Edit
                </Button>
              )}
            </div>
          </div>

          {/* Progress Overview */}
          <div className="bg-white/60 rounded-lg p-3 border border-blue-100">
            <div className="flex items-center justify-between text-xs text-pte-gray-medium mb-2">
              <span>Progress: {completedCount}/{scores.length} completed</span>
              <span>{totalRemaining} points remaining</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-[#04656D] to-[#034a52] h-2 rounded-full transition-all duration-300"
                style={{ width: `${(completedCount / scores.length) * 100}%` }}
              />
            </div>
          </div>
          
          {/* Score Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
            {scores.map((item, index) => (
              <div key={index} className="bg-white/80 rounded-md p-2 hover:border-[#04656D]/50 hover:shadow-sm transition-all duration-200 cursor-pointer border border-blue-100">
                <div className="text-center space-y-1">
                  <div className="text-xl font-bold text-pte-gray-dark">
                    {item.score}
                  </div>
                  <div className="text-xs text-pte-gray-medium font-medium">
                    {item.label}
                  </div>
                  {/* Tracking Elements */}
                  <div className="flex items-center justify-center space-x-1">
                    {item.completed ? (
                      <CheckCircle2 className="h-3 w-3 text-green-500" />
                    ) : (
                      <TrendingUp className="h-3 w-3 text-[#04656D]" />
                    )}
                    <span className="text-xs text-pte-gray-medium">
                      {item.completed ? 'Complete' : `${item.remaining} to go`}
                    </span>
                  </div>
                  {/* Target Indicator */}
                  <div className="text-xs text-pte-gray-medium">
                    Target: {item.target}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
      
      {/* Set Target Dialog */}
      <SetTargetDialog
        isOpen={showSetTargetDialog}
        onClose={() => setShowSetTargetDialog(false)}
        onTargetSet={handleTargetSet}
      />
    </Card>
  );
};