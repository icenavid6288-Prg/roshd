import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';

export type RootStackParamList = {
    Login: undefined;
    Register: undefined;
    Tabs: undefined;
    CourseDetail: { slug: string };
    Learning: { slug: string; lessonId?: number };
    Roadmap: undefined;
    FutureFile: undefined;
    ParentView: undefined;
    CoachQueue: undefined;
    AssessmentRequest: undefined;
    Sessions: undefined;
    Support: undefined;
    Settings: undefined;
};

export type TabsParamList = {
    Home: undefined;
    Roadmap: undefined;
    FutureFile: undefined;
    Dashboard: undefined;
    ProfileTab: undefined;
};

export type RootStackNavigation = NativeStackNavigationProp<RootStackParamList>;

export type TabStackNavigation = CompositeNavigationProp<
    BottomTabNavigationProp<TabsParamList>,
    NativeStackNavigationProp<RootStackParamList>
>;
