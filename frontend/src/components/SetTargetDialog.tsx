import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar, Target } from "lucide-react";
import { apiClient } from "@/utils/apiClient";

interface SetTargetDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onTargetSet: () => void;
}

export const SetTargetDialog = ({ isOpen, onClose, onTargetSet }: SetTargetDialogProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    exam_date: "",
    overall_target: 90,
    speaking_target: 25,
    writing_target: 25,
    reading_target: 25,
    listening_target: 25,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      const response = await apiClient.post('/target-tracker', formData);
      
      if (response.data && response.data.success) {
        onTargetSet();
        onClose();
        // Reset form
        setFormData({
          exam_date: "",
          overall_target: 90,
          speaking_target: 25,
          writing_target: 25,
          reading_target: 25,
          listening_target: 25,
        });
      }
    } catch (error) {
      console.error('Error setting target:', error);
      alert('Failed to set target. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-[#04656D]" />
            Set Your PTE Targets
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Exam Date */}
          <div className="space-y-2">
            <Label htmlFor="exam_date" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Exam Date
            </Label>
            <Input
              id="exam_date"
              type="date"
              value={formData.exam_date}
              onChange={(e) => handleInputChange('exam_date', e.target.value)}
              required
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          {/* Overall Target */}
          <div className="space-y-2">
            <Label htmlFor="overall_target">Overall Target Score</Label>
            <Input
              id="overall_target"
              type="number"
              min="1"
              max="90"
              value={formData.overall_target}
              onChange={(e) => handleInputChange('overall_target', parseInt(e.target.value) || 0)}
              required
            />
          </div>

          {/* Section Targets */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="speaking_target">Speaking</Label>
              <Input
                id="speaking_target"
                type="number"
                min="1"
                max="90"
                value={formData.speaking_target}
                onChange={(e) => handleInputChange('speaking_target', parseInt(e.target.value) || 0)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="writing_target">Writing</Label>
              <Input
                id="writing_target"
                type="number"
                min="1"
                max="90"
                value={formData.writing_target}
                onChange={(e) => handleInputChange('writing_target', parseInt(e.target.value) || 0)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="reading_target">Reading</Label>
              <Input
                id="reading_target"
                type="number"
                min="1"
                max="90"
                value={formData.reading_target}
                onChange={(e) => handleInputChange('reading_target', parseInt(e.target.value) || 0)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="listening_target">Listening</Label>
              <Input
                id="listening_target"
                type="number"
                min="1"
                max="90"
                value={formData.listening_target}
                onChange={(e) => handleInputChange('listening_target', parseInt(e.target.value) || 0)}
                required
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-[#04656D] hover:bg-[#034a52]"
            >
              {loading ? 'Setting...' : 'Set Target'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};


