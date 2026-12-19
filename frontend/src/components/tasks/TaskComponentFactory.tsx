import { ReadAloudTask } from "./ReadAloudTask";
import { RepeatSentenceTask } from "./RepeatSentenceTask";
import { DescribeImageTask } from "./DescribeImageTask";
import { AnswerShortQuestionTask } from "./AnswerShortQuestionTask";
import { RetellLectureTask } from "./RetellLectureTask";
import { SummarizeWrittenTextTask } from "./SummarizeWrittenTextTask";
import { MultipleChoiceMultipleAnswersTask } from "./MultipleChoiceMultipleAnswersTask";
import { ReorderParagraphsTask } from "./ReorderParagraphsTask";
import { FillInTheBlanksTask } from "./FillInTheBlanksTask";
import { ListeningMultipleChoiceTask } from "./ListeningMultipleChoiceTask";
import { FillInTheBlanksListeningTask } from "./FillInTheBlanksListeningTask";
import { FillInTheBlanksDropdownTask } from "./FillInTheBlanksDropdownTask";
import { ListeningMultipleChoiceMultipleAnswersTask } from "./ListeningMultipleChoiceMultipleAnswersTask";
import { HighlightCorrectSummaryTask } from "./HighlightCorrectSummaryTask";
import { SelectMissingWordTask } from "./SelectMissingWordTask";
import { HighlightIncorrectWordsTask } from "./HighlightIncorrectWordsTask";

interface TaskComponentFactoryProps {
  taskType: string;
  taskContent: string;
  primaryMediaUrl?: string;
  answerOptions?: Record<string, string>;
  expectedAnswer?: string;
  userAnswer?: string;
  showAnswer?: boolean;
  onRecordingComplete?: (audioUrl: string) => void;
  onAnswerSubmit?: (answer: string) => void;
  hideInstructions?: boolean;
}

export const TaskComponentFactory = ({ 
  taskType, 
  taskContent, 
  primaryMediaUrl,
  answerOptions,
  expectedAnswer,
  userAnswer,
  showAnswer = false,
  onRecordingComplete,
  onAnswerSubmit,
  hideInstructions = false
}: TaskComponentFactoryProps) => {
  switch (taskType) {
    case "Read Aloud":
      return (
        <ReadAloudTask 
          taskContent={taskContent} 
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onRecordingComplete={onRecordingComplete}
          hideInstructions={hideInstructions}
        />
      );
    case "Repeat Sentence":
      return (
        <RepeatSentenceTask 
          taskContent={taskContent} 
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onRecordingComplete={onRecordingComplete}
          hideInstructions={hideInstructions}
        />
      );
    case "Describe Image":
      return (
        <DescribeImageTask 
          taskContent={taskContent} 
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onRecordingComplete={onRecordingComplete}
          hideInstructions={hideInstructions}
        />
      );
    case "Answer Short Question":
      return (
        <AnswerShortQuestionTask 
          taskContent={taskContent} 
          primaryMediaUrl={primaryMediaUrl}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onRecordingComplete={onRecordingComplete}
          hideInstructions={hideInstructions}
        />
      );
    case "Re-tell Lecture":
      return (
        <RetellLectureTask 
          taskContent={taskContent} 
          primaryMediaUrl={primaryMediaUrl}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onRecordingComplete={onRecordingComplete}
          hideInstructions={hideInstructions}
        />
      );
    case "Summarize Written Text":
      return (
        <SummarizeWrittenTextTask 
          taskContent={taskContent} 
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Write Essay":
      return (
        <SummarizeWrittenTextTask 
          taskContent={taskContent} 
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Summarize Spoken Text":
      return (
        <RetellLectureTask 
          taskContent={taskContent} 
          primaryMediaUrl={primaryMediaUrl}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onRecordingComplete={onRecordingComplete}
          hideInstructions={hideInstructions}
        />
      );
    case "Multiple Choice - Single Answer":
      return (
        <MultipleChoiceMultipleAnswersTask 
          taskContent={taskContent} 
          answerOptions={answerOptions}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Multiple Choice - Multiple Answers":
      return (
        <MultipleChoiceMultipleAnswersTask 
          taskContent={taskContent} 
          answerOptions={answerOptions}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Re-order Paragraphs":
      return (
        <ReorderParagraphsTask 
          taskContent={taskContent} 
          answerOptions={answerOptions}
          expectedAnswer={expectedAnswer}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Fill in the Blanks - Reading":
      return (
        <FillInTheBlanksTask 
          taskContent={taskContent} 
          answerOptions={answerOptions ? Object.values(answerOptions) : []}
          expectedAnswer={expectedAnswer}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Fill in the Blanks - Reading (drag adn drop)":
      return (
        <FillInTheBlanksTask 
          taskContent={taskContent} 
          answerOptions={answerOptions ? Object.values(answerOptions) : []}
          expectedAnswer={expectedAnswer}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Multiple Choice - Listening":
      return (
        <ListeningMultipleChoiceTask 
          taskContent={taskContent} 
          primaryMediaUrl={primaryMediaUrl}
          answerOptions={answerOptions}
          expectedAnswer={expectedAnswer}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Fill in the Blanks - Listening":
      return (
        <FillInTheBlanksListeningTask 
          taskContent={taskContent} 
          primaryMediaUrl={primaryMediaUrl}
          answerOptions={answerOptions ? Object.values(answerOptions) : []}
          expectedAnswer={expectedAnswer}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Fill in the Blanks - Reading (Dropdown)":
      return (
        <FillInTheBlanksDropdownTask 
          taskContent={taskContent} 
          answerOptions={answerOptions as unknown as Record<string, string[]>}
          expectedAnswer={expectedAnswer}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Multiple Choice - Listening (Multiple Answers)":
      return (
        <ListeningMultipleChoiceMultipleAnswersTask 
          taskContent={taskContent} 
          primaryMediaUrl={primaryMediaUrl}
          answerOptions={answerOptions}
          expectedAnswer={expectedAnswer}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Highlight Correct Summary":
      return (
        <HighlightCorrectSummaryTask 
          taskContent={taskContent} 
          primaryMediaUrl={primaryMediaUrl}
          answerOptions={answerOptions}
          expectedAnswer={expectedAnswer}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Select Missing Word":
      return (
        <SelectMissingWordTask 
          taskContent={taskContent} 
          primaryMediaUrl={primaryMediaUrl}
          answerOptions={answerOptions}
          expectedAnswer={expectedAnswer}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    case "Highlight Incorrect Words":
      return (
        <HighlightIncorrectWordsTask 
          taskContent={taskContent} 
          primaryMediaUrl={primaryMediaUrl}
          answerOptions={answerOptions as unknown as Record<string, string[]>}
          expectedAnswer={expectedAnswer}
          userAnswer={userAnswer}
          showAnswer={showAnswer}
          onAnswerSubmit={onAnswerSubmit}
          hideInstructions={hideInstructions}
        />
      );
    
    // Add more task types here as needed
    
    default:
      // Default case for tasks with media content
      return (
        <>
          {primaryMediaUrl && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-2">Media Content</h4>
              <audio controls className="w-full">
                <source src={primaryMediaUrl} type="audio/mpeg" />
                Your browser does not support the audio element.
              </audio>
            </div>
          )}
        </>
      );
  }
};
