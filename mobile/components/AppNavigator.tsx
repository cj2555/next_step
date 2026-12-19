import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { Home, BookOpen, MessageSquare, User } from 'lucide-react-native';
import { authUtils, navigationService } from '../lib';
import HomePage from './HomePage';
import LoginScreen from './LoginScreen';
import TaskTypesScreen from './TaskTypesScreen';
import PracticeTasksScreen from './PracticeTasksScreen';
import TaskPracticeScreen from './TaskPracticeScreen';
import StudyPage from './StudyPage';
import CommunityPage from './CommunityPage';
import ProfilePage from './ProfilePage';
import VocabularyBooksScreen from './VocabularyBooksScreen';
import VocabularyWordsScreen from './VocabularyWordsScreen';
import MockTestsScreen from './MockTestsScreen';
import MockTestPageScreen from './MockTestPageScreen';
import GuideScreen from './GuideScreen';
import TopicDetailScreen from './TopicDetailScreen';
import ZenPracticePage from './ZenPracticePage';
import ZenPracticeSessionPage from './ZenPracticeSessionPage';
import ZenPracticeResultsPage from './ZenPracticeResultsPage';
import ShadowingPage from './ShadowingPage';
import GroupStudyScreen from './GroupStudyScreen';
import StudyCenterScreen from './StudyCenterScreen';
import NotificationScreen from './NotificationScreen';
import VideoCoursesScreen from './VideoCoursesScreen';
import CourseVideosScreen from './CourseVideosScreen';

type Screen = 
  | 'login' 
  | 'home' 
  | 'study'
  | 'community'
  | 'profile'
  | 'task-types' 
  | 'practice-tasks' 
  | 'task-practice'
  | 'vocabulary-books'
  | 'vocabulary-words'
  | 'mock-tests'
  | 'mock-test-page'
  | 'guide'
  | 'topic-detail'
  | 'zen-practice'
  | 'zen-practice-session'
  | 'zen-practice-results'
  | 'shadowing'
  | 'group-study'
  | 'study-center'
  | 'notifications'
  | 'video-courses'
  | 'course-videos';

interface NavigationState {
  screen: Screen;
  skillCategoryId?: number;
  taskTypeId?: number;
  taskId?: number;
  bookId?: number;
  testId?: number;
  topicNumber?: number;
  topicTitle?: string;
  course?: any; // VideoCourse data
  // Zen Practice state
  zenTasks?: any[];
  zenCurrentTaskIndex?: number;
  zenTotalTasks?: number;
  zenUserAnswers?: Record<number, string>;
  zenTimeSpent?: number;
}

const AppNavigator: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [navigationState, setNavigationState] = useState<NavigationState>({
    screen: 'login'
  });

  useEffect(() => {
    checkAuthStatus();
    
    // Set up navigation callback for API client
    navigationService.setNavigationCallback((screen: string, params?: any) => {
      if (screen === 'back') {
        // Handle back navigation
        return;
      }
      
      if (screen === 'Login') {
        // Handle 401 redirect to login
        setIsLoggedIn(false);
        setNavigationState({ screen: 'login' });
        return;
      }
      
      // Handle other navigation if needed
      setNavigationState({ screen: screen as Screen, ...params });
    });
  }, []);

  const checkAuthStatus = async () => {
    try {
      const loggedIn = await authUtils.isLoggedIn();
      setIsLoggedIn(loggedIn);
      setNavigationState({
        screen: loggedIn ? 'home' : 'login'
      });
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
    setNavigationState({ screen: 'home' });
  };

  const handleLogout = async () => {
    await authUtils.logout();
    setIsLoggedIn(false);
    setNavigationState({ screen: 'login' });
  };

  const navigateToTaskTypes = (skillCategoryId: number) => {
    setNavigationState({
      screen: 'task-types',
      skillCategoryId
    });
  };

  const navigateToPracticeTasks = (taskTypeId: number) => {
    setNavigationState({
      screen: 'practice-tasks',
      taskTypeId
    });
  };

  const navigateToTaskPractice = (taskId: number) => {
    setNavigationState({
      screen: 'task-practice',
      taskId,
      taskTypeId: navigationState.taskTypeId
    });
  };

  const navigateToGuide = () => {
    setNavigationState({ screen: 'guide' });
  };

  const navigateToTopic = (topicNumber: number, title: string) => {
    setNavigationState({
      screen: 'topic-detail',
      topicNumber,
      topicTitle: title
    });
  };

  const navigateBack = () => {
    switch (navigationState.screen) {
      case 'task-types':
        setNavigationState({ screen: 'home' });
        break;
      case 'practice-tasks':
        setNavigationState({ 
          screen: 'task-types', 
          skillCategoryId: navigationState.skillCategoryId 
        });
        break;
      case 'task-practice':
        setNavigationState({ 
          screen: 'practice-tasks', 
          taskTypeId: navigationState.taskTypeId 
        });
        break;
      case 'vocabulary-words':
        setNavigationState({ screen: 'vocabulary-books' });
        break;
      case 'vocabulary-books':
        setNavigationState({ screen: 'home' });
        break;
      case 'mock-test-page':
        setNavigationState({ screen: 'mock-tests' });
        break;
      case 'mock-tests':
        setNavigationState({ screen: 'home' });
        break;
      case 'topic-detail':
        setNavigationState({ screen: 'guide' });
        break;
      case 'guide':
        setNavigationState({ screen: 'home' });
        break;
      case 'zen-practice':
        setNavigationState({ screen: 'home' });
        break;
      case 'zen-practice-session':
        setNavigationState({ screen: 'zen-practice' });
        break;
      case 'zen-practice-results':
        setNavigationState({ screen: 'zen-practice' });
        break;
      case 'shadowing':
        setNavigationState({ screen: 'home' });
        break;
      case 'group-study':
        setNavigationState({ screen: 'home' });
        break;
      default:
        setNavigationState({ screen: 'home' });
    }
  };

  const navigateToTask = (taskId: number) => {
    setNavigationState({
      screen: 'task-practice',
      taskId,
      taskTypeId: navigationState.taskTypeId
    });
  };

  const navigateToVocabularyBooks = () => {
    setNavigationState({ screen: 'vocabulary-books' });
  };

  const navigateToVocabularyWords = (bookId: number) => {
    setNavigationState({
      screen: 'vocabulary-words',
      bookId
    });
  };

  const navigateToMockTests = () => {
    setNavigationState({ screen: 'mock-tests' });
  };

  const navigateToMockTest = (testId: number) => {
    setNavigationState({
      screen: 'mock-test-page',
      testId
    });
  };

  const navigateToZenPractice = () => {
    setNavigationState({ screen: 'zen-practice' });
  };

  const navigateToZenPracticeSession = (tasks: any[], currentTaskIndex: number, totalTasks: number) => {
    setNavigationState({
      screen: 'zen-practice-session',
      zenTasks: tasks,
      zenCurrentTaskIndex: currentTaskIndex,
      zenTotalTasks: totalTasks
    });
  };

  const navigateToZenPracticeResults = (tasks: any[], userAnswers: Record<number, string>, timeSpent: number, totalTasks: number) => {
    setNavigationState({
      screen: 'zen-practice-results',
      zenTasks: tasks,
      zenUserAnswers: userAnswers,
      zenTimeSpent: timeSpent,
      zenTotalTasks: totalTasks
    });
  };

  const navigateToShadowing = () => {
    setNavigationState({ screen: 'shadowing' });
  };

  const navigateToStudy = () => {
    setNavigationState({ screen: 'study' });
  };

  const navigateToGroupStudy = () => {
    setNavigationState({ screen: 'group-study' });
  };

  const navigateToNotifications = () => {
    setNavigationState({ screen: 'notifications' });
  };

  const handleSearchNavigation = (path: string) => {
    switch (path) {
      case 'task-types':
        // Navigate to task types with a default skill category
        setNavigationState({ screen: 'task-types', skillCategoryId: 1 });
        break;
      case 'vocabulary-books':
        navigateToVocabularyBooks();
        break;
      case 'mock-tests':
        navigateToMockTests();
        break;
      case 'zen-practice':
        navigateToZenPractice();
        break;
      case 'shadowing':
        navigateToShadowing();
        break;
      case 'group-study':
        navigateToGroupStudy();
        break;
      case 'guide':
        setNavigationState({ screen: 'guide' });
        break;
      case 'profile':
        setNavigationState({ screen: 'profile' });
        break;
      default:
        console.log('Unknown search path:', path);
    }
  };

  const navigateToVideoCourses = () => {
    setNavigationState({ screen: 'video-courses' });
  };

  const navigateToCourseVideos = (course: any) => {
    setNavigationState({
      screen: 'course-videos',
      course
    });
  };

  const handleBottomNavPress = (screen: 'home' | 'study' | 'mock-tests' | 'profile') => {
    setNavigationState({ screen });
  };

  const navigationItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'study', label: 'Study', icon: BookOpen },
    { id: 'mock-tests', label: 'Mock Tests', icon: MessageSquare },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#14B8A6" />
      </View>
    );
  }

  if (!isLoggedIn) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        onNavigateToRegister={() => {}} // Implement register navigation if needed
        onBack={() => {}}
      />
    );
  }

  const renderMainContent = () => {
    switch (navigationState.screen) {
      case 'home':
        return (
          <HomePage
            onNavigateToTaskTypes={navigateToTaskTypes}
            onNavigateToVocabularyBooks={navigateToVocabularyBooks}
            onNavigateToMockTests={navigateToMockTests}
            onNavigateToGuide={navigateToGuide}
            onNavigateToZenPractice={navigateToZenPractice}
            onNavigateToShadowing={navigateToShadowing}
            onNavigateToGroupStudy={navigateToGroupStudy}
            onNavigateToStudy={navigateToStudy}
            onNavigateToNotifications={navigateToNotifications}
            onNavigateToSearch={handleSearchNavigation}
            onNavigateToVideoCourses={navigateToVideoCourses}
          />
        );

      case 'study':
        return <StudyPage />;

      case 'mock-tests':
        return (
          <MockTestsScreen
            onBack={navigateBack}
            onNavigateToMockTest={navigateToMockTest}
          />
        );

      case 'profile':
        return <ProfilePage onLogout={handleLogout} onNavigateToVocabularyBooks={navigateToVocabularyBooks} onNavigateToStudy={() => setNavigationState({ screen: 'study' })} />;

      case 'task-types':
        return (
          <TaskTypesScreen
            skillCategoryId={navigationState.skillCategoryId!}
            onBack={navigateBack}
            onNavigateToPracticeTasks={navigateToPracticeTasks}
          />
        );

      case 'practice-tasks':
        return (
          <PracticeTasksScreen
            taskTypeId={navigationState.taskTypeId!}
            onBack={navigateBack}
            onNavigateToTaskPractice={navigateToTaskPractice}
          />
        );

      case 'task-practice':
        return (
          <TaskPracticeScreen
            taskTypeId={navigationState.taskTypeId!}
            taskId={navigationState.taskId!}
            onBack={navigateBack}
            onNavigateToTask={navigateToTask}
          />
        );

      case 'vocabulary-books':
        return (
          <VocabularyBooksScreen
            onBack={navigateBack}
            onNavigateToVocabularyWords={navigateToVocabularyWords}
          />
        );

      case 'vocabulary-words':
        return (
          <VocabularyWordsScreen
            bookId={navigationState.bookId!}
            onBack={navigateBack}
          />
        );

      case 'mock-tests':
        return (
          <MockTestsScreen
            onBack={navigateBack}
            onNavigateToMockTest={navigateToMockTest}
          />
        );

      case 'mock-test-page':
        return (
          <MockTestPageScreen
            testId={navigationState.testId!}
            onBack={navigateBack}
          />
        );

      case 'guide':
        return (
          <GuideScreen
            onNavigateToTopic={navigateToTopic}
          />
        );

      case 'topic-detail':
        return (
          <TopicDetailScreen
            topicNumber={navigationState.topicNumber!}
            title={navigationState.topicTitle!}
            onGoBack={navigateBack}
          />
        );

      case 'zen-practice':
        return (
          <ZenPracticePage
            onBack={navigateBack}
            onNavigateToSession={navigateToZenPracticeSession}
          />
        );

      case 'zen-practice-session':
        return (
          <ZenPracticeSessionPage
            tasks={navigationState.zenTasks!}
            currentTaskIndex={navigationState.zenCurrentTaskIndex!}
            totalTasks={navigationState.zenTotalTasks!}
            onBack={navigateBack}
            onNavigateToResults={navigateToZenPracticeResults}
          />
        );

      case 'zen-practice-results':
        return (
          <ZenPracticeResultsPage
            tasks={navigationState.zenTasks!}
            userAnswers={navigationState.zenUserAnswers!}
            timeSpent={navigationState.zenTimeSpent!}
            totalTasks={navigationState.zenTotalTasks!}
            onStartNewSession={() => setNavigationState({ screen: 'zen-practice' })}
            onGoHome={() => setNavigationState({ screen: 'home' })}
            onReviewTasks={() => setNavigationState({
              screen: 'zen-practice-session',
              zenTasks: navigationState.zenTasks,
              zenCurrentTaskIndex: 0,
              zenTotalTasks: navigationState.zenTotalTasks
            })}
          />
        );

      case 'shadowing':
        return (
          <ShadowingPage
            onBack={navigateBack}
          />
        );

      case 'group-study':
        return (
          <GroupStudyScreen
            onBack={navigateBack}
          />
        );

      case 'study-center':
        return (
          <StudyCenterScreen
            onBack={navigateBack}
          />
        );

      case 'notifications':
        return (
          <NotificationScreen
            onBack={navigateBack}
          />
        );

      case 'video-courses':
        return (
          <VideoCoursesScreen
            onBack={navigateBack}
            onNavigateToCourseVideos={navigateToCourseVideos}
          />
        );

      case 'course-videos':
        return (
          <CourseVideosScreen
            course={navigationState.course!}
            onBack={navigateBack}
          />
        );

      default:
        return (
          <HomePage
            onNavigateToTaskTypes={navigateToTaskTypes}
            onNavigateToVocabularyBooks={navigateToVocabularyBooks}
            onNavigateToMockTests={navigateToMockTests}
            onNavigateToGuide={navigateToGuide}
            onNavigateToZenPractice={navigateToZenPractice}
            onNavigateToShadowing={navigateToShadowing}
            onNavigateToGroupStudy={navigateToGroupStudy}
            onNavigateToStudyCenter={navigateToStudyCenter}
            onNavigateToNotifications={navigateToNotifications}
            onNavigateToSearch={handleSearchNavigation}
            onNavigateToVideoCourses={navigateToVideoCourses}
          />
        );
    }
  };

  // Show bottom navigation for all screens
  const showBottomNav = true;

  if (showBottomNav) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        {/* Main Content */}
        <View className="flex-1">
          {renderMainContent()}
        </View>

        {/* Bottom Navigation */}
        <View className="bg-white border-t border-gray-200 px-6 py-4 pb-8">
          <View className="flex-row justify-between items-center">
            {navigationItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = navigationState.screen === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  className="items-center"
                  onPress={() => handleBottomNavPress(item.id as any)}
                >
                  <View className="w-8 h-8 mb-1">
                    <IconComponent 
                      size={24} 
                      color={isActive ? '#14B8A6' : '#6B7280'} 
                    />
                  </View>
                  <Text
                    className={`text-xs font-medium ${
                      isActive ? 'text-teal-500' : 'text-gray-500'
                    }`}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // For practice screens, show without bottom navigation
  return renderMainContent();
};

export default AppNavigator;
