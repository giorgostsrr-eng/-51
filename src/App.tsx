import { useState, useEffect, type FormEvent } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Heart,
  History,
  Home,
  MessageCircle,
  MoreHorizontal,
  Search,
  Send,
  ShoppingBasket,
  Stethoscope,
  UserRound,
  UsersRound,
  Smartphone,
  Coffee,
  Sparkles,
  Star,
  Sparkle,
  ThumbsUp,
  Check,
  Navigation,
  AlertTriangle,
  Type,
  LogOut,
  ChevronRight,
  Info,
  X,
  SlidersHorizontal,
  Calendar as CalendarIcon,
  Bell,
  Volume2,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

type Role = 'senior' | 'assistant';
type Tab = 'home' | 'visits' | 'chat' | 'profile';
type RequestStatus = 'pending' | 'accepted' | 'on_the_way' | 'completed' | 'cancelled';

type Message = {
  sender: 'me' | 'contact';
  text: string;
  time: string;
};

type Contact = {
  id: string;
  name: string;
  subtitle: string;
  initials: string;
  color: string;
  online: boolean;
};

type Task = {
  name: string;
  description: string;
  icon: LucideIcon;
  color: string;
};

type RequestItem = {
  id: string;
  seniorName: string;
  tasks: string[];
  day: string;
  time: string;
  distance: string;
  initials: string;
  color: string;
  description?: string;
  isTopChoice?: boolean;
  matchReasons: string[];
  status: RequestStatus;
  volunteer?: string;
  rating?: number;
  matchScore?: number;
};

type AppLanguage = 'en' | 'el';
type NotificationItem = {
  id: string;
  title: string;
  text: string;
  unread: boolean;
  type: 'accepted' | 'cancelled' | 'info';
  audience: 'senior' | 'assistant' | 'all';
};

type SeniorProfile = {
  fullName: string;
  age: string;
  neighborhood: string;
  phone: string;
  bio: string;
  emergencyContact: string;
  preferences: string;
};

type VolunteerProfile = {
  fullName: string;
  age: string;
  neighborhood: string;
  phone: string;
  bio: string;
  availability: string;
  skills: string[];
};

const coreVolunteerSkills = [
  'Grocery & Errands',
  'Doctor Escort',
  'Tech Support',
  'Companionship & Walks',
  'Household Help',
];

const defaultSeniorProfile: SeniorProfile = {
  fullName: 'Mrs. Eleni M.',
  age: '72',
  neighborhood: 'Athens',
  phone: '',
  bio: 'Retired OPE employee who enjoys walks and coffee.',
  emergencyContact: 'Family contact · +30 210 555 0142',
  preferences: 'Clinic visits, walks, and help with groceries.',
};

const defaultVolunteerProfile: VolunteerProfile = {
  fullName: 'Giorgos K.',
  age: '22',
  neighborhood: 'Athens',
  phone: '',
  bio: 'I enjoy helping older neighbors with technology, groceries, and walking companionship.',
  availability: 'Mondays and Wednesdays, 9:00 AM–12:00 PM',
  skills: ['Grocery & Errands', 'Doctor Escort', 'Tech Support', 'Companionship & Walks'],
};

const tasks: Task[] = [
  { name: 'Groceries', description: 'Supermarket & supplies', icon: ShoppingBasket, color: 'bg-emerald-50 text-emerald-700' },
  { name: 'Doctor Escort', description: 'Clinic & pharmacy escort', icon: Stethoscope, color: 'bg-blue-50 text-blue-700' },
  { name: 'Companionship', description: 'Coffee, chats & walks', icon: Coffee, color: 'bg-amber-50 text-amber-700' },
  { name: 'Tech Support', description: 'Phone, bills & TV', icon: Smartphone, color: 'bg-violet-50 text-violet-700' },
  { name: 'Light Chores', description: 'A little help at home', icon: Sparkles, color: 'bg-rose-50 text-rose-700' },
];

const volunteerMatchProfile = {
  taskFit: {
    'Tech Support': 40,
    Groceries: 32,
    Companionship: 32,
    'Doctor Escort': 24,
    'Light Chores': 20,
  } as Record<string, number>,
};

const availableDays = [
  { id: 'Today', dayName: 'Fri', dateNum: '6', label: 'Today' },
  { id: 'Tomorrow', dayName: 'Sat', dateNum: '7', label: 'Tomorrow' },
  { id: 'Sun 8', dayName: 'Sun', dateNum: '8', label: 'Nov 8' },
  { id: 'Mon 9', dayName: 'Mon', dateNum: '9', label: 'Nov 9' },
  { id: 'Tue 10', dayName: 'Tue', dateNum: '10', label: 'Nov 10' },
  { id: 'Wed 11', dayName: 'Wed', dateNum: '11', label: 'Nov 11' },
  { id: 'Thu 12', dayName: 'Thu', dateNum: '12', label: 'Nov 12' },
  { id: 'Fri 13', dayName: 'Fri', dateNum: '13', label: 'Nov 13' },
];

const timeSlots = ['09:30 AM', '11:00 AM', '01:00 PM', '02:30 PM', '04:00 PM', '05:30 PM'];

const initialRequests: RequestItem[] = [
  {
    id: 'req-giorgos-1',
    seniorName: 'Mr. Giorgos K.',
    tasks: ['Tech Support'],
    day: 'Tomorrow',
    time: '10:30 AM',
    distance: '1.2 km away',
    initials: 'GK',
    color: 'bg-amber-700',
    description: 'Need help connecting my new tablet to Wi-Fi and setting up my email.',
    isTopChoice: false,
    matchReasons: ['💻 CS / Tech Background match', '📍 Nearby area'],
    status: 'pending',
  },
  {
    id: 'req-sofia-1',
    seniorName: 'Mrs. Sofia P.',
    tasks: ['Groceries'],
    day: 'Friday',
    time: '4:00 PM',
    distance: '600m away',
    initials: 'SP',
    color: 'bg-emerald-600',
    description: 'Carrying two heavy bags of fruits and water bottles from the local market.',
    isTopChoice: true,
    matchReasons: ['🛒 Very close to your location', '⏰ Fits your free afternoon hours'],
    status: 'pending',
  },
  {
    id: 'req-dimitris-1',
    seniorName: 'Mr. Dimitris M.',
    tasks: ['Companionship'],
    day: 'Saturday',
    time: '11:00 AM',
    distance: '800m away',
    initials: 'DM',
    color: 'bg-blue-700',
    description: 'Looking for someone to walk together around Syntagma square and have a coffee.',
    isTopChoice: false,
    matchReasons: ['☕ Loves walks & coffee chats', '📍 Walking distance'],
    status: 'pending',
  },
  {
    id: 'req-old-1',
    seniorName: 'Mrs. Eleni M.',
    tasks: ['Companionship'],
    day: 'Last Tuesday',
    time: '11:00 AM',
    distance: 'Distance unavailable',
    initials: 'EM',
    color: 'bg-rose-600',
    matchReasons: [],
    status: 'completed',
    volunteer: 'Giorgos K.',
    rating: 5,
  },
];

const getTime = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

const copy = {
  en: {
    goodMorning: 'Good morning',
    requestHelp: 'Request Help',
    postRequest: 'Submit Request',
    selectNeed: 'What do you need help with?',
    findStudent: 'Continue',
    confirmationTitle: 'Request submitted',
    confirmationText: 'Your request is now visible to volunteers. We will notify you in this app when a volunteer accepts.',
    volunteerProfile: 'Volunteer profile',
    notifications: 'Notifications',
    markRead: 'Mark all as read',
    acceptVisit: 'Accept Visit',
    acceptConfirm: 'Confirm acceptance',
    acceptSuccess: 'Visit accepted',
    switchRole: 'Switch role',
    elderly: 'Elderly',
    volunteer: 'Volunteer',
    largeText: 'Large Text Mode',
    language: 'Language',
    voice: 'Read this screen',
    matchLimited: 'Match based on limited information',
  },
  el: {
    goodMorning: 'Καλημέρα',
    requestHelp: 'Ζήτηση βοήθειας',
    postRequest: 'Υποβολή αιτήματος',
    selectNeed: 'Με τι χρειάζεστε βοήθεια;',
    findStudent: 'Συνέχεια',
    confirmationTitle: 'Το αίτημα υποβλήθηκε',
    confirmationText: 'Το αίτημά σας είναι πλέον ορατό στους εθελοντές. Θα ειδοποιηθείτε στην εφαρμογή όταν κάποιος εθελοντής το αποδεχθεί.',
    volunteerProfile: 'Προφίλ εθελοντή',
    notifications: 'Ειδοποιήσεις',
    markRead: 'Σήμανση όλων ως αναγνωσμένων',
    acceptVisit: 'Αποδοχή επίσκεψης',
    acceptConfirm: 'Επιβεβαίωση αποδοχής',
    acceptSuccess: 'Η επίσκεψη αποδεκτή',
    switchRole: 'Αλλαγή ρόλου',
    elderly: 'Ηλικιωμένος',
    volunteer: 'Εθελοντής',
    largeText: 'Μεγάλο μέγεθος κειμένου',
    language: 'Γλώσσα',
    voice: 'Ανάγνωση αυτής της οθόνης',
    matchLimited: 'Αξιολόγηση με περιορισμένες πληροφορίες',
  },
} as const;

const translations: Record<string, string> = {
  Groceries: 'Ψώνια',
  'Supermarket & supplies': 'Σούπερ μάρκετ και προμήθειες',
  'Doctor Escort': 'Συνοδεία σε γιατρό',
  'Clinic & pharmacy escort': 'Συνοδεία σε ιατρείο και φαρμακείο',
  Companionship: 'Συντροφιά',
  'Coffee, chats & walks': 'Καφές, συζήτηση και περίπατοι',
  'Tech Support': 'Τεχνική υποστήριξη',
  'Phone, bills & TV': 'Κινητό, λογαριασμοί και τηλεόραση',
  'Light Chores': 'Ελαφριές δουλειές',
  'A little help at home': 'Λίγη βοήθεια στο σπίτι',
  Today: 'Σήμερα',
  Tomorrow: 'Αύριο',
  Fri: 'Παρ',
  Sat: 'Σάβ',
  Sun: 'Κυρ',
  Mon: 'Δευ',
  Tue: 'Τρί',
  Wed: 'Τετ',
  Thu: 'Πέμ',
  'Nov 8': '8 Νοε',
  'Nov 9': '9 Νοε',
  'Nov 10': '10 Νοε',
  'Nov 11': '11 Νοε',
  'Nov 12': '12 Νοε',
  'Nov 13': '13 Νοε',
  'Good morning,': 'Καλημέρα,',
  'Step 1 of 2': 'Βήμα 1 από 2',
  'Step 2 of 2': 'Βήμα 2 από 2',
  'Select a need': 'Επιλέξτε τι χρειάζεστε',
  'What do you need help with?': 'Με τι χρειάζεστε βοήθεια;',
  'Back to Services': 'Πίσω στις υπηρεσίες',
  'Selected Service:': 'Επιλεγμένη υπηρεσία:',
  'Select Date': 'Επιλέξτε ημερομηνία',
  'Full Calendar 📅': 'Πλήρες ημερολόγιο 📅',
  'Select Time': 'Επιλέξτε ώρα',
  'Special Notes / Description': 'Ειδικές σημειώσεις / Περιγραφή',
  'e.g. Escort to clinic, help with heavy bags, etc...': 'π.χ. Συνοδεία σε ιατρείο, βοήθεια με βαριές σακούλες κ.λπ.',
  'Your schedule': 'Το πρόγραμμά σας',
  'My Visits': 'Οι επισκέψεις μου',
  'Active Requests': 'Ενεργά αιτήματα',
  'No active requests. Post one from Home!': 'Δεν υπάρχουν ενεργά αιτήματα. Δημιουργήστε ένα από την Αρχική!',
  '🚗 Giorgos is on the way!': '🚗 Ο Γιώργος είναι καθ’ οδόν!',
  'Finding Student...': 'Αναζήτηση φοιτητή...',
  'Past Visits History': 'Ιστορικό προηγούμενων επισκέψεων',
  'Assisted by': 'Με τη βοήθεια του/της',
  'Assigned Tasks': 'Ανατεθειμένες εργασίες',
  'My Schedule': 'Το πρόγραμμά μου',
  'Active Visits': 'Ενεργές επισκέψεις',
  'No active visits accepted yet. Accept a request from the Feed!': 'Δεν έχετε αποδεχτεί ακόμη κάποια ενεργή επίσκεψη. Αποδεχτείτε ένα αίτημα από τη ροή!',
  '🚗 On the way': '🚗 Καθ’ οδόν',
  Accepted: 'Έγινε αποδοχή',
  'Start Route (On the way 🚗)': 'Έναρξη διαδρομής (Καθ’ οδόν 🚗)',
  'Mark Completed': 'Ολοκλήρωση',
  'Completed Visits History': 'Ιστορικό ολοκληρωμένων επισκέψεων',
  Completed: 'Ολοκληρώθηκε',
  Available: 'Διαθέσιμος',
  'Recommended requests near you': 'Προτεινόμενα αιτήματα κοντά σας',
  'Recommended Visits': 'Προτεινόμενες επισκέψεις',
  'Smart Feed': 'Έξυπνη ροή',
  'No open requests right now. Switch to Senior mode to post one!': 'Δεν υπάρχουν διαθέσιμα αιτήματα αυτήν τη στιγμή. Μεταβείτε στη λειτουργία ηλικιωμένου για να δημιουργήσετε ένα!',
  Match: 'Αντιστοιχία',
  'Why this visit fits you': 'Γιατί αυτή η επίσκεψη σας ταιριάζει',
  Details: 'Λεπτομέρειες',
  'Stay connected': 'Μείνετε σε επαφή',
  'Your conversations': 'Οι συνομιλίες σας',
  Messages: 'Μηνύματα',
  'Search messages': 'Αναζήτηση μηνυμάτων',
  'Recent DMs': 'Πρόσφατες συνομιλίες',
  'Active now': 'Ενεργός τώρα',
  Quick: 'Γρήγορες απαντήσεις:',
  'Message...': 'Μήνυμα...',
  'Profile & Settings': 'Προφίλ και ρυθμίσεις',
  'Edit Profile': 'Επεξεργασία προφίλ',
  'Save Changes': 'Αποθήκευση αλλαγών',
  'Profile updated successfully.': 'Το προφίλ ενημερώθηκε με επιτυχία.',
  'Full Name is required.': 'Το ονοματεπώνυμο είναι υποχρεωτικό.',
  'Personal Details': 'Προσωπικά στοιχεία',
  'Full Name': 'Ονοματεπώνυμο',
  Age: 'Ηλικία',
  'Neighborhood / Location': 'Γειτονιά / Τοποθεσία',
  'Phone Number': 'Τηλέφωνο',
  'Bio / About Me': 'Βιογραφικό / Σχετικά με εμένα',
  'Emergency Contact': 'Επαφή έκτακτης ανάγκης',
  Preferences: 'Προτιμήσεις',
  Availability: 'Διαθεσιμότητα',
  'Not provided': 'Δεν έχει συμπληρωθεί',
  'Location not provided': 'Δεν έχει οριστεί τοποθεσία',
  'Skills & Areas of Help': 'Δεξιότητες και είδη βοήθειας',
  'Select the help you can offer. These skills appear on your public profile.': 'Επιλέξτε τη βοήθεια που μπορείτε να προσφέρετε. Οι δεξιότητες εμφανίζονται στο δημόσιο προφίλ σας.',
  'Grocery & Errands': 'Ψώνια και εξωτερικές δουλειές',
  'Companionship & Walks': 'Παρέα και περίπατοι',
  'Household Help': 'Βοήθεια στο σπίτι',
  '+ Add custom skill...': '+ Προσθήκη δεξιότητας...',
  'Custom skill': 'Προσαρμοσμένη δεξιότητα',
  Add: 'Προσθήκη',
  'Remove skill': 'Αφαίρεση δεξιότητας',
  'No skills selected yet.': 'Δεν έχουν επιλεγεί δεξιότητες.',
  'Select the help you can offer': 'Επιλέξτε τη βοήθεια που μπορείτε να προσφέρετε',
  'Student Volunteer': 'Φοιτητής εθελοντής',
  'View Volunteer Profile': 'Προβολή προφίλ εθελοντή',
  'CareBridge member · Athens': 'Μέλος του CareBridge · Αθήνα',
  'Accessibility & Actions': 'Προσβασιμότητα και ενέργειες',
  'Large Text Mode': 'Λειτουργία μεγάλου κειμένου',
  'Easier reading for seniors': 'Ευκολότερη ανάγνωση για ηλικιωμένους',
  'English / Ελληνικά': 'Αγγλικά / Ελληνικά',
  'Switch to Volunteer view': 'Μετάβαση στην προβολή εθελοντή',
  'Switch to Elderly view': 'Μετάβαση στην προβολή ηλικιωμένου',
  'Logout (Home Screen)': 'Αποσύνδεση (Αρχική οθόνη)',
  'Background & Needs': 'Ιστορικό και ανάγκες',
  'Retired OPE Employee': 'Συνταξιούχος υπάλληλος ΟΠΕ',
  'Loves Walks & Coffee': 'Αγαπά τους περιπάτους και τον καφέ',
  'Frequent Clinic Escort Needed': 'Χρειάζεται συχνά συνοδεία σε ιατρείο',
  'MY SKILLS & OFFERINGS': 'ΟΙ ΔΕΞΙΟΤΗΤΕΣ ΚΑΙ ΟΙ ΠΡΟΣΦΟΡΕΣ ΜΟΥ',
  'What I can offer in my neighborhood': 'Τι μπορώ να προσφέρω στη γειτονιά μου',
  '🛒 Groceries': '🛒 Ψώνια',
  '💻 Tech Support': '💻 Τεχνική υποστήριξη',
  '🩺 Pharmacy & Clinic': '🩺 Φαρμακείο και ιατρείο',
  '☕ Companionship & Walks': '☕ Συντροφιά και περίπατοι',
  '🚗 Vehicle Available': '🚗 Διαθέσιμο αυτοκίνητο',
  'Availability settings opened!': 'Άνοιξαν οι ρυθμίσεις διαθεσιμότητας!',
  'Edit Availability & Hours': 'Επεξεργασία διαθεσιμότητας και ωραρίου',
  'Account Actions': 'Ενέργειες λογαριασμού',
  Book: 'Κράτηση',
  Feed: 'Ροή',
  Chat: 'Συνομιλία',
  Profile: 'Προφίλ',
  'Senior View': 'Προβολή ηλικιωμένου',
  'Assistant View': 'Προβολή εθελοντή',
  'Main navigation': 'Κύρια πλοήγηση',
  'Emergency Alert': 'Ειδοποίηση έκτακτης ανάγκης',
  'Contact family and local emergency contacts (+30 210 555 0142)?': 'Να επικοινωνήσουμε με την οικογένεια και τις τοπικές επαφές έκτακτης ανάγκης (+30 210 555 0142);',
  Cancel: 'Ακύρωση',
  'Call Now': 'Καλέστε τώρα',
  'Emergency contact notified!': 'Ειδοποιήθηκε η επαφή έκτακτης ανάγκης!',
  'Choose a date': 'Επιλέξτε ημερομηνία',
  'Select any day for your visit': 'Επιλέξτε οποιαδήποτε ημέρα για την επίσκεψή σας',
  'Close calendar': 'Κλείσιμο ημερολογίου',
  'Previous month': 'Προηγούμενος μήνας',
  'Next month': 'Επόμενος μήνας',
  Close: 'Κλείσιμο',
  'Connecting seniors with trusted local student volunteers in your neighborhood.': 'Συνδέουμε ηλικιωμένους με έμπιστους φοιτητές εθελοντές της γειτονιάς σας.',
  'Choose mode to enter': 'Επιλέξτε τρόπο σύνδεσης',
  'I need help (Senior / Family)': 'Χρειάζομαι βοήθεια (Ηλικιωμένος / Οικογένεια)',
  'Post visit requests & find student volunteers': 'Δημιουργήστε αιτήματα επίσκεψης και βρείτε φοιτητές εθελοντές',
  'I want to help (Student Volunteer)': 'Θέλω να βοηθήσω (Φοιτητής εθελοντής)',
  'Browse nearby visits & offer companionship': 'Δείτε κοντινές επισκέψεις και προσφέρετε συντροφιά',
  'University Project Mockup · CareBridge 2026': 'Πρωτότυπο πανεπιστημιακού έργου · CareBridge 2026',
  'View My Request': 'Δείτε το αίτημά μου',
  'Your technology skills match this request.': 'Οι τεχνολογικές σας δεξιότητες ταιριάζουν με αυτό το αίτημα.',
  'You have grocery assistance experience.': 'Έχετε εμπειρία στην παροχή βοήθειας με τα ψώνια.',
  'Your preferences include companionship and walks.': 'Οι προτιμήσεις σας περιλαμβάνουν συντροφιά και περιπάτους.',
  'The assistance type matches one of your available skills.': 'Το είδος βοήθειας ταιριάζει με μία από τις διαθέσιμες δεξιότητές σας.',
  'This request is close to your location.': 'Αυτό το αίτημα βρίσκεται κοντά στην τοποθεσία σας.',
  'This request is in a nearby area.': 'Αυτό το αίτημα βρίσκεται σε κοντινή περιοχή.',
  'Very close (under 500 m).': 'Πολύ κοντά (κάτω από 500 μ.).',
  'Nearby (under 1 km).': 'Κοντά (κάτω από 1 χλμ.).',
  'Within 3 km.': 'Σε απόσταση έως 3 χλμ.',
  'More than 3 km away.': 'Σε απόσταση μεγαλύτερη από 3 χλμ.',
  'Distance unavailable; no proximity points awarded.': 'Η απόσταση δεν είναι διαθέσιμη· δεν προστίθενται βαθμοί εγγύτητας.',
  'This time matches the volunteer’s recorded availability.': 'Η ώρα ταιριάζει με τη δηλωμένη διαθεσιμότητα του εθελοντή.',
  'This time is outside the volunteer’s recorded availability.': 'Η ώρα είναι εκτός της δηλωμένης διαθεσιμότητας του εθελοντή.',
  'Demo availability: Mondays and Wednesdays, 9:00 AM–12:00 PM (sample data).': 'Ενδεικτική διαθεσιμότητα: Δευτέρα και Τετάρτη, 09:00–12:00 (δοκιμαστικά δεδομένα).',
  'Requested': 'Υποβλήθηκε',
  'Student Found': 'Βρέθηκε φοιτητής',
  'On the way 🚗': 'Καθ’ οδόν 🚗',
  Done: 'Ολοκληρώθηκε',
  'Good morning': 'Καλημέρα',
  'Mr. Giorgos K.': 'Κος Γιώργος Κ.',
  'Mrs. Sofia P.': 'Κα Σοφία Π.',
  'Mr. Dimitris M.': 'Κος Δημήτρης Μ.',
  'Mrs. Eleni M.': 'Κα Ελένη Μ.',
  'Mrs. Eleni': 'Κα Ελένη',
  'Giorgos K.': 'Γιώργος Κ.',
  Friday: 'Παρασκευή',
  Saturday: 'Σάββατο',
  'Last Tuesday': 'Προηγούμενη Τρίτη',
  '1.2 km away': '1,2 χλμ. μακριά',
  '600m away': '600 μ. μακριά',
  '800m away': '800 μ. μακριά',
  'Distance unavailable': 'Η απόσταση δεν είναι διαθέσιμη',
  'Need escort to Athens General Clinic for routine checkup and pharmacy pickup.': 'Χρειάζομαι συνοδεία στο Γενικό Νοσοκομείο Αθηνών για έναν τακτικό έλεγχο και για να περάσω από το φαρμακείο.',
  'Need help connecting my new tablet to Wi-Fi and setting up my email.': 'Χρειάζομαι βοήθεια για να συνδέσω το νέο μου τάμπλετ στο Wi-Fi και να ρυθμίσω το email μου.',
  'Carrying two heavy bags of fruits and water bottles from the local market.': 'Χρειάζομαι βοήθεια για να μεταφέρω δύο βαριές σακούλες με φρούτα και μπουκάλια νερού από την τοπική αγορά.',
  'Looking for someone to walk together around Syntagma square and have a coffee.': 'Ψάχνω κάποιον να περπατήσουμε μαζί στην πλατεία Συντάγματος και να πιούμε έναν καφέ.',
  'Student Volunteer · CS AUEB': 'Φοιτητής εθελοντής · Πληροφορική ΟΠΑ',
  'CareBridge member': 'Μέλος του CareBridge',
  'I am ready!': 'Είμαι έτοιμη!',
  'Thank you so much!': 'Ευχαριστώ πολύ!',
  'See you at the entrance': 'Τα λέμε στην είσοδο',
  'On my way! 🚗': 'Έρχομαι! 🚗',
  'I am here at the door': 'Είμαι στην πόρτα',
  'Got the supplies 🛒': 'Έφερα τα ψώνια 🛒',
  'Hello Giorgos! I am ready whenever you are.': 'Γεια σου Γιώργο! Είμαι έτοιμη όποτε είσαι κι εσύ.',
  'Good morning, Mrs. Eleni! How can I help today?': 'Καλημέρα, κυρία Ελένη! Πώς μπορώ να βοηθήσω σήμερα;',
  'AUEB · Computer Science': 'ΟΠΑ · Πληροφορική',
  'Computer Science Student · AUEB': 'Φοιτητής Πληροφορικής · ΟΠΑ',
  'Notes from Senior': 'Σημειώσεις από τον/την ηλικιωμένο/η',
  'No special notes.': 'Δεν υπάρχουν ειδικές σημειώσεις.',
  'Smart Match Reasons': 'Λόγοι έξυπνης αντιστοίχισης',
  'Sample visits': 'Ενδεικτικές επισκέψεις',
  'Sample rating': 'Ενδεικτική βαθμολογία',
  Skills: 'Δεξιότητες',
  Reviews: 'Κριτικές',
  'Very patient and helpful with my tablet.': 'Είχε πολλή υπομονή και με βοήθησε με το τάμπλετ μου.',
  'Arrived on time and was kind to me.': 'Ήρθε στην ώρα του και ήταν πολύ ευγενικός μαζί μου.',
  'Close profile': 'Κλείσιμο προφίλ',
  'Welcome to CareBridge': 'Καλώς ήρθατε στο CareBridge',
  'You can manage requests and messages here.': 'Μπορείτε να διαχειρίζεστε αιτήματα και μηνύματα εδώ.',
  'No special notes provided.': 'Δεν έχουν δοθεί ειδικές σημειώσεις.',
  'Request cancelled': 'Το αίτημα ακυρώθηκε',
  'Visit accepted': 'Η επίσκεψη έγινε αποδεκτή',
  'Skip tour': 'Παράλειψη ξενάγησης',
  'Back': 'Πίσω',
  'Continue': 'Συνέχεια',
  'Enter CareBridge': 'Είσοδος στο CareBridge',
  'Step 1 of 3': 'Βήμα 1 από 3',
  'Step 2 of 3': 'Βήμα 2 από 3',
  'Step 3 of 3': 'Βήμα 3 από 3',
  'CareBridge walkthrough': 'Ξενάγηση στο CareBridge',
  'Emergency SOS': 'SOS έκτακτης ανάγκης',
  'How CareBridge helps': 'Πώς βοηθά το CareBridge',
  'CareBridge connects older adults who need everyday help with local student volunteers.': 'Το CareBridge συνδέει ηλικιωμένους που χρειάζονται καθημερινή βοήθεια με φοιτητές εθελοντές της περιοχής.',
  'Ask for groceries, a clinic escort, technology help, or companionship.': 'Ζητήστε βοήθεια για ψώνια, συνοδεία σε γιατρό, τεχνολογία ή παρέα.',
  'How to use the app': 'Πώς να χρησιμοποιήσετε την εφαρμογή',
  'Elderly users: choose a task, set the visit day and time, add notes, and post the request.': 'Ηλικιωμένοι: επιλέξτε δραστηριότητα, ημέρα και ώρα, προσθέστε σημειώσεις και υποβάλετε το αίτημα.',
  'Volunteers: browse the Feed, review a request, and accept a visit you can help with.': 'Εθελοντές: δείτε τη ροή αιτημάτων, ελέγξτε τις λεπτομέρειες και αποδεχτείτε μια επίσκεψη που μπορείτε να αναλάβετε.',
  'Switch roles any time': 'Αλλάξτε ρόλο όποτε θέλετε',
  'Use the role buttons in the top bar to switch between Elderly and Student Volunteer views. Your requests and visit progress are shared between the two demo views.': 'Χρησιμοποιήστε τα κουμπιά ρόλων στην επάνω μπάρα για εναλλαγή μεταξύ της προβολής ηλικιωμένου και εθελοντή. Τα αιτήματα και η πρόοδος των επισκέψεων εμφανίζονται και στις δύο δοκιμαστικές προβολές.',
  'I enjoy helping older neighbors with technology, groceries, and walking companionship.': 'Μου αρέσει να βοηθώ ηλικιωμένους γείτονες με την τεχνολογία, τα ψώνια και τη συντροφιά στους περιπάτους.',
  'Reviews and visit statistics are sample demonstration data and have not been verified.': 'Οι κριτικές και τα στατιστικά επισκέψεων είναι ενδεικτικά δεδομένα και δεν έχουν επαληθευτεί.',
  'Demonstration status:': 'Κατάσταση επίδειξης:',
  'student verification is not connected to a real backend.': 'η επαλήθευση φοιτητή δεν είναι συνδεδεμένη με πραγματικό backend.',
  'Cancel Request': 'Ακύρωση αιτήματος',
  'AM': 'π.μ.',
  'PM': 'μ.μ.',
};

export default function App() {
  const [showWelcome, setShowWelcome] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState<number | null>(0);
  const [role, setRole] = useState<Role>('senior');
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [language, setLanguage] = useState<AppLanguage>(() => (localStorage.getItem('carebridge-language') as AppLanguage) || 'en');
  const [largeFont, setLargeFont] = useState(() => role === 'senior' ? localStorage.getItem('carebridge-large-font') !== 'false' : localStorage.getItem('carebridge-large-font') === 'true');
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: 'welcome', title: 'Welcome to CareBridge', text: 'You can manage requests and messages here.', unread: false, type: 'info', audience: 'all' },
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showVolunteerProfile, setShowVolunteerProfile] = useState(false);
  const [pendingAcceptance, setPendingAcceptance] = useState<RequestItem | null>(null);
  const [acceptSuccess, setAcceptSuccess] = useState(false);
  const [seniorProfile, setSeniorProfile] = useState<SeniorProfile>(defaultSeniorProfile);
  const [seniorProfileDraft, setSeniorProfileDraft] = useState<SeniorProfile>(defaultSeniorProfile);
  const [isEditingSeniorProfile, setIsEditingSeniorProfile] = useState(false);
  const [volunteerProfile, setVolunteerProfile] = useState<VolunteerProfile>(defaultVolunteerProfile);
  const [volunteerProfileDraft, setVolunteerProfileDraft] = useState<VolunteerProfile>(defaultVolunteerProfile);
  const [isEditingVolunteerProfile, setIsEditingVolunteerProfile] = useState(false);
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [profileToast, setProfileToast] = useState('');

  // Senior 2-Step Form states
  const [bookingStep, setBookingStep] = useState<1 | 2>(1);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [visitDay, setVisitDay] = useState('Today');
  const [visitTime, setVisitTime] = useState('02:30 PM');
  const [visitDescription, setVisitDescription] = useState('Need escort to Athens General Clinic for routine checkup and pharmacy pickup.');
  const [requestPosted, setRequestPosted] = useState(false);
  const [showSosModal, setShowSosModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date(2026, 10, 1));

  // Assistant Details Modal state
  const [selectedDetailRequest, setSelectedDetailRequest] = useState<RequestItem | null>(null);

  const [requestsList, setRequestsList] = useState<RequestItem[]>(initialRequests);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');

  const [conversations, setConversations] = useState<Record<string, Message[]>>({
    giorgos: [{ sender: 'contact', text: 'Good morning, Mrs. Eleni! How can I help today?',     time: '9:30 AM' }],
    eleni: [{ sender: 'contact', text: 'Hello Giorgos! I am ready whenever you are.', time: '9:32 AM' }],
  });

  const seniorContacts: Contact[] = [
    { id: 'giorgos', name: volunteerProfile.fullName, subtitle: `Student Volunteer · ${volunteerProfile.neighborhood}`, initials: volunteerProfile.fullName.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase(), color: 'bg-blue-700', online: true },
  ];

  const assistantContacts: Contact[] = [
    { id: 'eleni', name: seniorProfile.fullName, subtitle: `CareBridge member · ${seniorProfile.neighborhood}`, initials: seniorProfile.fullName.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase(), color: 'bg-rose-600', online: true },
  ];

  const contacts = role === 'senior' ? seniorContacts : assistantContacts;
  const currentContact = contacts.find(contact => contact.id === activeConversation);
  const formatCalendarDate = (date: Date) => {
    if (date.getFullYear() === 2026 && date.getMonth() === 10) {
      if (date.getDate() === 6) return 'Today';
      if (date.getDate() === 7) return 'Tomorrow';
    }

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      ...(date.getFullYear() === 2026 ? {} : { year: 'numeric' }),
    });
  };

  const calendarMonthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
  const calendarDayOffset = (calendarMonthStart.getDay() + 6) % 7;
  const daysInCalendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const calendarCellCount = Math.ceil((calendarDayOffset + daysInCalendarMonth) / 7) * 7;
  const calendarCells = Array.from(
    { length: calendarCellCount },
    (_, index) => index < calendarDayOffset || index >= calendarDayOffset + daysInCalendarMonth
      ? null
      : index - calendarDayOffset + 1,
  );

  const t = (key: keyof typeof copy.en) => copy[language][key];
  const translateTime = (time: string) => language === 'el'
    ? time.replace(' AM', ' π.μ.').replace(' PM', ' μ.μ.')
    : time;
  const translateText = (text: string) => {
    if (language === 'en') return text;
    const directTranslation = translations[text];
    if (directTranslation) return directTranslation;

    const cancelledRequest = text.match(/^Your (.+) request was cancelled\.$/);
    if (cancelledRequest) return `Το αίτημα για ${translations[cancelledRequest[1]] ?? cancelledRequest[1]} ακυρώθηκε.`;

    const acceptedRequest = text.match(/^(.+) accepted your (.+) request for (.+) at (.+)\.$/);
    if (acceptedRequest) {
      return `${translations[acceptedRequest[1]] ?? acceptedRequest[1]} αποδέχθηκε το αίτημα για ${translations[acceptedRequest[2]] ?? acceptedRequest[2]} για ${translations[acceptedRequest[3]] ?? acceptedRequest[3]} στις ${translateTime(acceptedRequest[4])}.`;
    }

    const acceptedMessage = text.match(/^Hi (.+)! I accepted your request for (.+) \((.+) at (.+)\)\. See you then!$/);
    if (acceptedMessage) {
      return `Γεια σας, ${translations[acceptedMessage[1]] ?? acceptedMessage[1]}! Αποδέχθηκα το αίτημα για ${translations[acceptedMessage[2]] ?? acceptedMessage[2]} (${translations[acceptedMessage[3]] ?? acceptedMessage[3]} στις ${translateTime(acceptedMessage[4])}). Τα λέμε τότε!`;
    }

    const dateLabel = text.match(/^([A-Z][a-z]{2} \d{1,2})(, \d{4})?$/);
    if (dateLabel) {
      const date = new Date(`${dateLabel[1]}${dateLabel[2] ?? ', 2026'}`);
      if (!Number.isNaN(date.getTime())) {
        return date.toLocaleDateString('el-GR', {
          day: 'numeric',
          month: 'short',
          ...(dateLabel[2] ? { year: 'numeric' } : {}),
        });
      }
    }

    return text;
  };

  useEffect(() => {
    localStorage.setItem('carebridge-language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('carebridge-role', role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem('carebridge-large-font', String(largeFont));
  }, [largeFont]);

  const calculateMatch = (request: RequestItem) => {
    const reasons: string[] = [];
    const task = request.tasks[0];
    const skillForTask: Record<string, string> = {
      Groceries: 'Grocery & Errands',
      'Doctor Escort': 'Doctor Escort',
      'Tech Support': 'Tech Support',
      Companionship: 'Companionship & Walks',
      'Light Chores': 'Household Help',
    };
    const taskFitScore = volunteerProfile.skills.includes(skillForTask[task] ?? task)
      ? volunteerMatchProfile.taskFit[task] ?? 0
      : 0;
    if (taskFitScore > 0) {
      if (task === 'Tech Support') {
        reasons.push('Your technology skills match this request.');
      } else if (task === 'Groceries') {
        reasons.push('You have grocery assistance experience.');
      } else if (task === 'Companionship') {
        reasons.push('Your preferences include companionship and walks.');
      } else {
        reasons.push('The assistance type matches one of your available skills.');
      }
    }

    const distanceMeters = request.distance.match(/([0-9,.]+)\s*(km|m)/i);
    let distanceScore = 0;
    if (distanceMeters) {
      const value = parseFloat(distanceMeters[1].replace(',', '.'));
      const kilometers = distanceMeters[2].toLowerCase() === 'km' ? value : value / 1000;
      distanceScore = kilometers <= 0.5
        ? 30
        : Math.round(30 * Math.max(0, 1 - kilometers / 3));
      if (kilometers < 0.5) reasons.push('Very close (under 500 m).');
      else if (kilometers < 1) reasons.push('Nearby (under 1 km).');
      else if (kilometers <= 3) reasons.push('Within 3 km.');
      else reasons.push('More than 3 km away.');
    } else {
      reasons.push('Distance unavailable; no proximity points awarded.');
    }

    const day = request.day === 'Today'
      ? 'Fri'
      : request.day === 'Tomorrow'
        ? 'Sat'
        : request.day.slice(0, 3);
    const timeMatch = request.time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    let scheduleScore = 0;
    if (timeMatch) {
      const hour = Number(timeMatch[1]) % 12 + (timeMatch[3].toUpperCase() === 'PM' ? 12 : 0);
      const minutes = hour * 60 + Number(timeMatch[2]);
      const dayAliases: Record<string, string[]> = {
        Mon: ['mon', 'monday'],
        Tue: ['tue', 'tuesday'],
        Wed: ['wed', 'wednesday'],
        Thu: ['thu', 'thursday'],
        Fri: ['fri', 'friday'],
        Sat: ['sat', 'saturday'],
        Sun: ['sun', 'sunday'],
      };
      const availability = volunteerProfile.availability.toLocaleLowerCase();
      const hasDay = (dayAliases[day] ?? [day.toLocaleLowerCase()])
        .some(alias => new RegExp(`\\b${alias}`, 'i').test(availability));
      const timeRanges = Array.from(
        volunteerProfile.availability.matchAll(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/gi),
      );
      const parseAvailabilityTime = (match: RegExpMatchArray) => {
        const hour = Number(match[1]) % 12 + (match[3].toUpperCase() === 'PM' ? 12 : 0);
        return hour * 60 + Number(match[2] ?? 0);
      };
      const isAvailable = hasDay
        && timeRanges.length >= 2
        && minutes >= parseAvailabilityTime(timeRanges[0])
        && minutes <= parseAvailabilityTime(timeRanges[1]);
      if (isAvailable) {
        scheduleScore = 30;
        reasons.push('This time matches the volunteer’s recorded availability.');
      } else {
        reasons.push('This time is outside the volunteer’s recorded availability.');
      }
    } else {
      reasons.push(t('matchLimited'));
    }

    return {
      score: Math.min(taskFitScore + distanceScore + scheduleScore, 100),
      reasons,
    };
  };

  const speakScreen = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const summary = language === 'el'
      ? `Οθόνη CareBridge. ${role === 'senior' ? 'Ρόλος ηλικιωμένου.' : 'Ρόλος εθελοντή.'} Δείτε τις κύριες ενέργειες στο κάτω μέρος.`
      : `CareBridge screen. ${role === 'senior' ? 'Elderly role.' : 'Volunteer role.'} Main actions are below.`;
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(summary));
  };

  const renderCalendarModal = () => showCalendarModal && (
    <div
      className="absolute inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={() => setShowCalendarModal(false)}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="calendar-dialog-title"
        onClick={event => event.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 id="calendar-dialog-title" className="text-base font-bold text-slate-900">{translateText('Choose a date')}</h2>
            <p className="mt-0.5 text-xs text-slate-500">{translateText('Select any day for your visit')}</p>
          </div>
          <button
            type="button"
            aria-label={translateText('Close calendar')}
            onClick={() => setShowCalendarModal(false)}
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            aria-label={translateText('Previous month')}
            onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          >
            <ChevronRight className="h-4 w-4 rotate-180" />
          </button>
          <h3 className="text-sm font-bold text-slate-800">
            {calendarMonth.toLocaleDateString(language === 'el' ? 'el-GR' : 'en-US', { month: 'long', year: 'numeric' })}
          </h3>
          <button
            type="button"
            aria-label={translateText('Next month')}
            onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {(language === 'el' ? ['Δ', 'Τ', 'Τ', 'Π', 'Π', 'Σ', 'Κ'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']).map((day, index) => (
            <span key={`${day}-${index}`} className="py-2 text-[10px] font-semibold text-slate-400">{day}</span>
          ))}
          {calendarCells.map((day, index) => {
            if (day === null) return <span key={`empty-${index}`} />;
            const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
            const isSelected = visitDay === formatCalendarDate(date);
            return (
              <button
                type="button"
                key={day}
                aria-pressed={isSelected}
                onClick={() => {
                  setVisitDay(formatCalendarDate(date));
                  setShowCalendarModal(false);
                }}
                className={`aspect-square rounded-xl text-sm font-medium transition ${
                  isSelected
                    ? 'bg-blue-700 font-bold text-white'
                    : 'text-slate-700 hover:bg-blue-50 hover:text-blue-800'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setShowCalendarModal(false)}
          className="mt-4 w-full rounded-xl bg-slate-100 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
        >
          Close
        </button>
      </section>
    </div>
  );

  const selectRoleFromWelcome = (selectedRole: Role) => {
    setRole(selectedRole);
    setShowWelcome(false);
    setActiveTab('home');
    setBookingStep(1);
  };

  const finishOnboarding = () => {
    setOnboardingStep(null);
    setShowWelcome(false);
    setActiveTab('home');
  };

  const continueOnboarding = () => {
    if (onboardingStep === 1) {
      setShowWelcome(false);
      setOnboardingStep(2);
      return;
    }
    if (onboardingStep === 2) {
      finishOnboarding();
      return;
    }
    setOnboardingStep(1);
  };

  const postRequest = () => {
    if (selectedTasks.length !== 1) return;
    const newReq: RequestItem = {
      id: `req-${Date.now()}`,
      seniorName: seniorProfile.fullName,
      tasks: selectedTasks,
      day: visitDay,
      time: visitTime,
      distance: '400m away',
      initials: 'EM',
      color: 'bg-rose-600',
      description: visitDescription || 'No special notes provided.',
      isTopChoice: true,
      matchReasons: [],
      status: 'pending',
      volunteer: 'Finding Student...',
    };
    setRequestsList(prev => [newReq, ...prev]);
    setRequestPosted(true);
    setSelectedTasks([]);
    setBookingStep(1);
  };

  const updateRequestStatus = (reqId: string, newStatus: RequestStatus) => {
    setRequestsList(prev =>
      prev.map(r => (r.id === reqId ? { ...r, status: newStatus, volunteer: volunteerProfile.fullName } : r))
    );
  };

  const updateRating = (reqId: string, newRating: number) => {
    setRequestsList(prev =>
      prev.map(r => (r.id === reqId ? { ...r, rating: newRating } : r))
    );
  };

  const cancelRequest = (reqId: string) => {
    const target = requestsList.find(request => request.id === reqId);
    if (!target) return;
    setRequestsList(prev => prev.map(request => request.id === reqId ? { ...request, status: 'cancelled' } : request));
    setNotifications(prev => [{
      id: `cancelled-${reqId}-${Date.now()}`,
      title: 'Request cancelled',
      text: `Your ${target.tasks.join(', ')} request was cancelled.`,
      unread: true,
      type: 'cancelled',
      audience: 'senior',
    }, ...prev]);
  };

  const acceptRequest = (reqId: string) => {
    const targetReq = requestsList.find(r => r.id === reqId);
    if (!targetReq) return;

    updateRequestStatus(reqId, 'accepted');
    setNotifications(prev => [{
      id: `accepted-${reqId}-${Date.now()}`,
      title: 'Visit accepted',
      text: `${volunteerProfile.fullName} accepted your ${targetReq.tasks.join(', ')} request for ${targetReq.day} at ${targetReq.time}.`,
      unread: true,
      type: 'accepted',
      audience: 'senior',
    }, ...prev]);
    setAcceptSuccess(true);
    window.setTimeout(() => setAcceptSuccess(false), 3500);

    const autoMsgSenior: Message = {
      sender: 'contact',
      text: `Hi ${seniorProfile.fullName}! I accepted your request for ${targetReq.tasks.join(', ')} (${targetReq.day} at ${targetReq.time}). See you then!`,
      time: getTime(),
    };
    const autoMsgAssistant: Message = {
      sender: 'me',
      text: `Hi ${seniorProfile.fullName}! I accepted your request for ${targetReq.tasks.join(', ')} (${targetReq.day} at ${targetReq.time}). See you then!`,
      time: getTime(),
    };

    setConversations(prev => ({
      ...prev,
      giorgos: [...(prev['giorgos'] || []), autoMsgSenior],
      eleni: [...(prev['eleni'] || []), autoMsgAssistant],
    }));

    if (selectedDetailRequest?.id === reqId) {
      setSelectedDetailRequest(null);
    }
  };

  const sendQuickMessage = (text: string) => {
    if (!activeConversation) return;
    setConversations(current => ({
      ...current,
      [activeConversation]: [
        ...(current[activeConversation] ?? []),
        { sender: 'me', text, time: getTime() },
      ],
    }));
  };

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = messageText.trim();
    if (!text || !activeConversation) return;
    sendQuickMessage(text);
    setMessageText('');
  };

  const eleniBookings = requestsList.filter(r => r.seniorName === seniorProfile.fullName);
  const upcomingEleni = eleniBookings.filter(r => r.status !== 'completed' && r.status !== 'cancelled');
  const pastEleni = eleniBookings.filter(r => r.status === 'completed');

  const alexAcceptedVisits = requestsList.filter(r => r.volunteer === volunteerProfile.fullName && r.status !== 'completed' && r.status !== 'pending' && r.status !== 'cancelled');
  const alexPastVisits = requestsList.filter(r => r.volunteer === volunteerProfile.fullName && r.status === 'completed');
  const pendingRequestsForPal = requestsList.filter(r => r.status === 'pending');

  const getStepIndex = (status: RequestStatus) => {
    switch (status) {
      case 'pending': return 1;
      case 'accepted': return 2;
      case 'on_the_way': return 3;
      case 'completed': return 4;
      default: return 1;
    }
  };

  const renderProgressBar = (status: RequestStatus) => {
    const currentStep = getStepIndex(status);
    const steps = [
      { label: translateText('Requested'), icon: CalendarDays },
      { label: translateText('Student Found'), icon: CheckCircle2 },
      { label: translateText('On the way 🚗'), icon: Navigation },
      { label: translateText('Done'), icon: Check },
    ];

    return (
      <div className="mt-3 pt-3 border-t border-blue-100">
        <div className="flex items-center justify-between relative mb-2">
          <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-slate-200 -translate-y-1/2 z-0" />
          <div
            className="absolute top-1/2 left-4 h-0.5 bg-blue-600 -translate-y-1/2 z-0 transition-all duration-300"
            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 85}%` }}
          />

          {steps.map((step, idx) => {
            const stepNum = idx + 1;
            const isDone = stepNum <= currentStep;
            const isCurrent = stepNum === currentStep;

            return (
              <div key={step.label} className="flex flex-col items-center relative z-10">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all ${
                    isDone
                      ? isCurrent
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                        : 'bg-blue-600 text-white'
                      : 'bg-white text-slate-400 border-2 border-slate-200'
                  }`}
                >
                  {isDone ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : stepNum}
                </div>
                <span className={`mt-1.5 text-[9px] font-medium ${isDone ? 'text-blue-900 font-semibold' : 'text-slate-400'}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderWelcomeScreen = () => (
    <div className="flex flex-col h-full bg-gradient-to-b from-blue-900 via-blue-800 to-slate-900 text-white px-6 py-8 justify-between">
      <div className="pt-6 text-center space-y-3">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white/10 backdrop-blur-md text-white border border-white/20 shadow-xl">
          <Heart className="h-8 w-8 fill-white" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">CareBridge</h1>
        <p className="text-xs text-blue-200 max-w-xs mx-auto leading-relaxed">
          {translateText('Connecting seniors with trusted local student volunteers in your neighborhood.')}
        </p>
      </div>

      <div className="space-y-3 py-6">
        <p className="text-center text-xs font-semibold uppercase tracking-wider text-blue-300">{translateText('Choose mode to enter')}</p>
        
        <button
          type="button"
          onClick={() => selectRoleFromWelcome('senior')}
          className="flex w-full items-center justify-between rounded-2xl bg-white p-4 text-slate-900 shadow-lg transition active:scale-[0.98] hover:bg-slate-50"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-800">
              <UsersRound className="h-6 w-6" />
            </span>
            <div className="text-left">
              <span className="block text-sm font-bold">{translateText('I need help (Senior / Family)')}</span>
              <span className="block text-xs text-slate-500">{translateText('Post visit requests & find student volunteers')}</span>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => selectRoleFromWelcome('assistant')}
          className="flex w-full items-center justify-between rounded-2xl bg-white/10 border border-white/20 p-4 text-white shadow-lg transition active:scale-[0.98] hover:bg-white/20"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-white">
              <GraduationCap className="h-6 w-6" />
            </span>
            <div className="text-left">
              <span className="block text-sm font-bold">{translateText('I want to help (Student Volunteer)')}</span>
              <span className="block text-xs text-blue-200">{translateText('Browse nearby visits & offer companionship')}</span>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-blue-300 shrink-0" />
        </button>
      </div>

      <p className="text-center text-[11px] text-blue-300/60">{translateText('University Project Mockup · CareBridge 2026')}</p>
    </div>
  );

  const renderSeniorHome = () => (
    <div className={`space-y-5 px-5 py-5 ${largeFont ? 'text-base' : 'text-sm'}`}>
      <div>
        <p className="text-slate-500">{translateText('Good morning,')}</p>
        <h1 className={`mt-0.5 font-bold tracking-tight text-slate-900 ${largeFont ? 'text-3xl' : 'text-2xl'}`}>{translateText(seniorProfile.fullName)}</h1>
      </div>

      {requestPosted && (
        <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-600" />
              <div>
                <p className="text-base font-bold">{t('confirmationTitle')}</p>
                <p className="mt-1 text-sm leading-relaxed">{t('confirmationText')}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRequestPosted(false)}
              aria-label={translateText('Dismiss')}
              className="rounded-full p-1 text-emerald-700 hover:bg-emerald-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('visits')}
            className="mt-2 w-full rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white"
          >
            {language === 'el' ? 'Δείτε το αίτημά μου' : 'View My Request'}
          </button>
        </div>
      )}

      {bookingStep === 1 ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-[11px] font-bold text-blue-800 uppercase tracking-wider">
              {translateText('Step 1 of 2')}
            </span>
            <span className="text-xs text-slate-400">{translateText('Select a need')}</span>
          </div>

          <h2 className="text-base font-bold text-slate-900">{translateText('What do you need help with?')}</h2>

          <div className="space-y-2.5">
            {tasks.map(task => {
              const Icon = task.icon;
              const selected = selectedTasks.includes(task.name);
              return (
                <button
                  type="button"
                  key={task.name}
                  aria-pressed={selected}
                  onClick={() => {
                    setSelectedTasks(selected ? [] : [task.name]);
                    setRequestPosted(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition ${selected ? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-600' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                >
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${task.color}`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block font-semibold text-slate-800 ${largeFont ? 'text-base' : 'text-sm'}`}>{translateText(task.name)}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{translateText(task.description)}</span>
                  </span>
                  {selected && <CheckCircle2 className="h-6 w-6 shrink-0 text-blue-700" />}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setBookingStep(2)}
            disabled={selectedTasks.length === 0}
            className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-800 py-4 font-bold text-white shadow-lg shadow-blue-900/15 transition hover:bg-blue-900 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ${largeFont ? 'text-base' : 'text-sm'}`}
          >
            <span>{t('requestHelp')}</span>
            <ChevronRight className="h-5 w-5" />
          </button>
        </section>
      ) : (
        /* STEP 2: DATE AND TIME SELECTION */
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setBookingStep(1)}
              className="flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" /> {translateText('Back to Services')}
            </button>
            <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-[11px] font-bold text-blue-800 uppercase tracking-wider">
              {translateText('Step 2 of 2')}
            </span>
          </div>

          <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-3 flex items-center justify-between">
            <span className="text-xs text-blue-900">{translateText('Selected Service:')}</span>
            <span className="text-xs font-bold text-blue-800 bg-white px-2.5 py-1 rounded-lg border border-blue-200">{selectedTasks.map(translateText).join(', ')}</span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 shadow-sm">
            
            {/* HORIZONTAL SCROLLING DATE STRIP */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
                  <CalendarIcon className="h-4 w-4 text-blue-700" /> {translateText('Select Date')}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCalendarModal(true)}
                  className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-50"
                >
                  {translateText('Full Calendar 📅')}
                </button>
              </div>

              {/* Horizontal Scroll Container */}
              <div className="flex gap-2.5 overflow-x-auto pb-2 pt-1 px-0.5 scrollbar-thin">
                {availableDays.map(item => {
                  const isSelected = visitDay === item.id || visitDay === item.label;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setVisitDay(item.label)}
                      className={`flex w-16 shrink-0 flex-col items-center justify-center rounded-2xl border py-2.5 px-2 transition-all active:scale-95 ${
                        isSelected
                          ? 'border-blue-600 bg-blue-700 text-white shadow-md ring-2 ring-blue-200'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      <span className={`text-[10px] uppercase font-bold tracking-wider ${isSelected ? 'text-blue-200' : 'text-slate-400'}`}>
                        {translateText(item.dayName)}
                      </span>
                      <span className="text-base font-black my-0.5 leading-none">{item.dateNum}</span>
                      <span className={`text-[10px] font-medium ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                        {translateText(item.label)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* UNIFIED TIME SLOT GRID */}
            <div className="space-y-3 pt-1 border-t border-slate-100">
              <h3 className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
                <Clock3 className="h-4 w-4 text-blue-700" /> {translateText('Select Time')}
              </h3>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {timeSlots.map(slot => {
                  const isSelected = visitTime === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setVisitTime(slot)}
                      className={`min-w-0 rounded-xl border px-1.5 py-2.5 text-[11px] font-bold transition active:scale-95 sm:text-xs ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 text-blue-800 ring-2 ring-blue-600'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {translateTime(slot)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DESCRIPTION TEXTAREA */}
            <div className="pt-1 border-t border-slate-100">
              <label className="mb-1.5 block text-xs font-bold text-slate-800 uppercase tracking-wider">
                {translateText('Special Notes / Description')}
              </label>
              <textarea
                rows={3}
                onChange={e => setVisitDescription(e.target.value)}
                placeholder={translateText('e.g. Escort to clinic, help with heavy bags, etc...')}
                value={translateText(visitDescription)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 outline-none focus:border-blue-600 focus:bg-white transition"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={postRequest}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-800 py-4 font-bold text-white shadow-lg shadow-blue-900/15 transition hover:bg-blue-900 active:scale-[0.99] ${largeFont ? 'text-base' : 'text-sm'}`}
          >
            <Heart className="h-5 w-5" />
            {t('postRequest')}
          </button>
        </section>
      )}

    </div>
  );

  const renderSeniorVisits = () => (
    <div className="space-y-5 px-5 py-5">
      <div>
        <p className="text-sm text-slate-500 font-medium">{translateText('Your schedule')}</p>
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">{translateText('My Visits')}</h1>
      </div>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <CalendarCheck className="h-4 w-4 text-blue-700" />
          {translateText('Active Requests')} ({upcomingEleni.length})
        </h2>
        {upcomingEleni.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-400">
            {translateText('No active requests. Post one from Home!')}
          </div>
        ) : (
          upcomingEleni.map(b => (
            <div key={b.id} className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-800 uppercase tracking-wide">{b.tasks.map(translateText).join(', ')}</span>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  b.status === 'on_the_way'
                    ? 'bg-blue-600 text-white animate-pulse'
                    : b.status === 'accepted'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {b.status === 'on_the_way'
                    ? translateText('🚗 Giorgos is on the way!')
                    : b.status === 'accepted'
                    ? `${language === 'el' ? 'Επιβεβαιώθηκε' : 'Confirmed'}: ${translateText(b.volunteer ?? '')}`
                    : translateText('Finding Student...')}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Clock3 className="h-4 w-4 text-slate-400" />
                {translateText(b.day)} {language === 'el' ? 'στις' : 'at'} {translateTime(b.time)}
              </div>

              {renderProgressBar(b.status)}

              {b.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => cancelRequest(b.id)}
                  className="mt-3 w-full rounded-xl border border-rose-200 bg-white py-2.5 text-xs font-bold text-rose-700"
                >
                  {language === 'el' ? 'Ακύρωση αιτήματος' : 'Cancel Request'}
                </button>
              )}

              {b.status !== 'pending' && (
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                  <button
                    type="button"
                    onClick={() => { setActiveTab('chat'); setActiveConversation('giorgos'); }}
                    className="text-xs font-bold text-blue-700 underline flex items-center gap-1"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> {language === 'el' ? 'Συνομιλία με' : 'Chat with'} {translateText(b.volunteer ?? '')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowVolunteerProfile(true)}
                    className="text-xs font-bold text-blue-700 underline"
                  >
                    {translateText('View Volunteer Profile')}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </section>

      <section className="space-y-3 pt-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <History className="h-4 w-4 text-slate-500" />
          {translateText('Past Visits History')} ({pastEleni.length})
        </h2>
        <div className="space-y-2.5">
          {pastEleni.map(b => (
            <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-800">{b.tasks.map(translateText).join(', ')}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{translateText(b.day)} · {translateText('Assisted by')} {translateText(b.volunteer ?? '')}</p>
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => updateRating(b.id, star)}
                    className="p-0.5 transition active:scale-125"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        star <= (b.rating || 5)
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-slate-100 text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderAssistantVisits = () => (
    <div className="space-y-5 px-5 py-5">
      <div>
        <p className="text-sm text-slate-500 font-medium">{translateText('Assigned Tasks')}</p>
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">{translateText('My Schedule')}</h1>
      </div>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <CalendarCheck className="h-4 w-4 text-blue-700" />
          {translateText('Active Visits')} ({alexAcceptedVisits.length})
        </h2>
        {alexAcceptedVisits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-400">
            {translateText('No active visits accepted yet. Accept a request from the Feed!')}
          </div>
        ) : (
          alexAcceptedVisits.map(visit => (
            <div key={visit.id} className="rounded-2xl border border-blue-200 bg-white p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{translateText(visit.seniorName)}</h3>
                  <p className="text-xs font-medium text-blue-800">{visit.tasks.map(translateText).join(', ')}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  visit.status === 'on_the_way' ? 'bg-blue-600 text-white' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {visit.status === 'on_the_way' ? translateText('🚗 On the way') : translateText('Accepted')}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock3 className="h-3.5 w-3.5" />
                {translateText(visit.day)} {language === 'el' ? 'στις' : 'at'} {translateTime(visit.time)} · <span className="font-semibold text-slate-600">{translateText(visit.distance)}</span>
              </div>

              <div className="pt-1 flex gap-2">
                {visit.status === 'accepted' && (
                  <button
                    type="button"
                    onClick={() => updateRequestStatus(visit.id, 'on_the_way')}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-800"
                  >
                    <Navigation className="h-3.5 w-3.5" /> {translateText('Start Route (On the way 🚗)')}
                  </button>
                )}
                {visit.status === 'on_the_way' && (
                  <button
                    type="button"
                    onClick={() => updateRequestStatus(visit.id, 'completed')}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-800"
                  >
                    <Check className="h-3.5 w-3.5" /> {translateText('Mark Completed')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => { setActiveTab('chat'); setActiveConversation('eleni'); }}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <MessageCircle className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="space-y-3 pt-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <History className="h-4 w-4 text-slate-500" />
          {translateText('Completed Visits History')} ({alexPastVisits.length})
        </h2>
        <div className="space-y-2.5">
          {alexPastVisits.map(b => (
            <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-800">{translateText(b.seniorName)} · {b.tasks.map(translateText).join(', ')}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{translateText(b.day)} · {translateText('Completed')}</p>
              </div>
              <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {b.rating}.0
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderAssistantHome = () => (
    <div className="space-y-4 px-5 py-5">
      <div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">{translateText('Good morning,')}</p>
            <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">{translateText(volunteerProfile.fullName)}</h1>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {translateText('Available')}
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-500">{translateText('Recommended requests near you')}</p>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-blue-50 px-3.5 py-3">
        <span className="flex items-center gap-2 text-xs font-medium text-blue-900">
          <Sparkle className="h-4 w-4 text-blue-700" />
          {translateText('Recommended Visits')}
        </span>
        <span className="text-[10px] font-semibold text-blue-700 bg-white px-2 py-0.5 rounded-md">{translateText('Smart Feed')}</span>
      </div>

      <div className="space-y-3">
        {pendingRequestsForPal.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-400">
            {translateText('No open requests right now. Switch to Senior mode to post one!')}
          </div>
        ) : (
          [...pendingRequestsForPal]
            .sort((a, b) => calculateMatch(b).score - calculateMatch(a).score)
            .map(request => {
            const match = calculateMatch(request);
            const isStrongMatch = match.score >= 75;
            return (
            <article key={request.id} className={`rounded-2xl border p-4 shadow-sm transition ${isStrongMatch ? 'border-blue-400 bg-blue-50/30 ring-1 ring-blue-400' : 'border-slate-200 bg-white'}`}>
              <div className="flex items-start gap-3">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${request.color}`}>
                  {request.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <h2 className="truncate text-sm font-bold text-slate-900">{translateText(request.seniorName)}</h2>
                    {isStrongMatch ? (
                      <span className="flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                        <ThumbsUp className="h-3 w-3" /> {match.score}% {translateText('Match')}
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                        {match.score}% {translateText('Match')}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-blue-800">{request.tasks.map(translateText).join(', ')}</p>
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-slate-50 p-2.5 space-y-1 border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{translateText('Why this visit fits you')}</p>
                {match.reasons.map((reason, idx) => (
                  <p key={idx} className="text-[11px] font-medium text-slate-600 flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-blue-600" />
                    {translateText(reason)}
                  </p>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" /> {translateText(request.day)} · {translateTime(request.time)}</span>
                {request.isTopChoice && <span className="font-semibold text-slate-600">{translateText(request.distance)}</span>}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDetailRequest(request)}
                  className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
                >
                  <Info className="h-3.5 w-3.5 text-slate-500" /> {translateText('Details')}
                </button>

                <button
                  type="button"
                  onClick={() => setPendingAcceptance(request)}
                  className="flex items-center justify-center gap-1 rounded-xl bg-blue-800 py-2.5 text-xs font-bold text-white transition hover:bg-blue-900 active:scale-[0.98]"
                >
                  {t('acceptVisit')}
                </button>
              </div>
            </article>
            );
          })
        )}
      </div>
    </div>
  );

  const renderInbox = () => (
    <section className="min-h-full bg-white">
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-400">{translateText(role === 'senior' ? 'Stay connected' : 'Your conversations')}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{translateText('Messages')}</h1>
        </div>
        <button type="button" className="rounded-full p-2 text-slate-600 hover:bg-slate-100">
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </div>
      <div className="px-5 pb-4">
        <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5 text-slate-400">
          <Search className="h-4 w-4" />
          <span className="text-sm">{translateText('Search messages')}</span>
        </div>
      </div>
      <div className="px-5 pb-2 text-xs font-semibold text-slate-500">{translateText('Recent DMs')}</div>
      <div>
        {contacts.map(contact => {
          const messages = conversations[contact.id] ?? [];
          const lastMessage = messages[messages.length - 1];
          return (
            <button
              type="button"
              key={contact.id}
              onClick={() => setActiveConversation(contact.id)}
              className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-slate-50"
            >
              <span className="relative shrink-0">
                <span className={`flex h-14 w-14 items-center justify-center rounded-full text-sm font-bold text-white ${contact.color}`}>
                  {contact.initials}
                </span>
                {contact.online && <span className="absolute right-0 bottom-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-slate-900">{translateText(contact.name)}</span>
                  <span className="shrink-0 text-[10px] text-slate-400">{lastMessage?.time && translateTime(lastMessage.time)}</span>
                </span>
                <span className="mt-1 block truncate text-xs text-slate-500">{lastMessage ? translateText(lastMessage.text) : ''}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );

  const renderConversation = () => {
    if (!currentContact) return null;
    const quickReplies = role === 'senior'
      ? ['I am ready!', 'Thank you so much!', 'See you at the entrance']
      : ['On my way! 🚗', 'I am here at the door', 'Got the supplies 🛒'];

    return (
      <section className="flex h-full min-h-[520px] flex-col bg-white">
        <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveConversation(null)}
              className="rounded-full p-1.5 text-slate-600 hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${currentContact.color}`}>
              {currentContact.initials}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-slate-900">{translateText(currentContact.name)}</span>
              <span className="block text-[11px] text-slate-500">
                {currentContact.online ? translateText('Active now') : translateText(currentContact.subtitle)}
              </span>
            </span>
          </div>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {(conversations[currentContact.id] ?? []).map((message, index) => (
            <div key={`${currentContact.id}-${index}`} className={`flex flex-col ${message.sender === 'me' ? 'items-end' : 'items-start'}`}>
              <p className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${message.sender === 'me' ? 'rounded-br-md bg-blue-700 text-white' : 'rounded-bl-md bg-slate-100 text-slate-800'}`}>
                {message.text}
              </p>
              <span className="mt-1 px-1 text-[10px] text-slate-400">{translateTime(message.time)}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 overflow-x-auto bg-slate-50 border-t border-slate-100">
          <span className="text-[10px] font-bold text-slate-400 shrink-0">{translateText('Quick')}</span>
          {quickReplies.map((reply, i) => (
            <button
              key={i}
              type="button"
              onClick={() => sendQuickMessage(reply)}
              className="shrink-0 rounded-full bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 active:scale-95 transition"
            >
              {translateText(reply)}
            </button>
          ))}
        </div>

        <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-slate-100 px-3 py-3">
          <input
            value={messageText}
            onChange={event => setMessageText(event.target.value)}
            placeholder={translateText('Message...')}
            className="min-w-0 flex-1 rounded-full bg-slate-100 px-4 py-2.5 text-sm text-slate-800 outline-none"
          />
          <button type="submit" disabled={!messageText.trim()} className="rounded-full p-2.5 text-blue-700 disabled:opacity-40">
            <Send className="h-5 w-5" />
          </button>
        </form>
      </section>
    );
  };

  const notifyProfileSaved = () => {
    setProfileToast(translateText('Profile updated successfully.'));
    window.setTimeout(() => setProfileToast(''), 3000);
  };

  const renderProfileInput = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    type = 'text',
    multiline = false,
  ) => (
    <label className="block space-y-1.5 text-left">
      <span className="text-xs font-semibold text-slate-700">{translateText(label)}</span>
      {multiline ? (
        <textarea
          value={value}
          onChange={event => onChange(event.target.value)}
          rows={3}
          className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={event => onChange(event.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
        />
      )}
    </label>
  );

  const toggleVolunteerSkill = (skill: string) => {
    setVolunteerProfileDraft(current => ({
      ...current,
      skills: current.skills.includes(skill)
        ? current.skills.filter(item => item !== skill)
        : [...current.skills, skill],
    }));
  };

  const addCustomVolunteerSkill = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const skill = customSkillInput.trim();
    if (!skill) return;
    setVolunteerProfileDraft(current => {
      if (current.skills.some(item => item.toLocaleLowerCase() === skill.toLocaleLowerCase())) return current;
      return { ...current, skills: [...current.skills, skill] };
    });
    setCustomSkillInput('');
  };

  const saveSeniorProfile = () => {
    const previousName = seniorProfile.fullName;
    if (!seniorProfileDraft.fullName.trim()) {
      setProfileToast(translateText('Full Name is required.'));
      return;
    }
    setSeniorProfile(seniorProfileDraft);
    setRequestsList(current => current.map(request =>
      request.seniorName === previousName
        ? { ...request, seniorName: seniorProfileDraft.fullName }
        : request
    ));
    setIsEditingSeniorProfile(false);
    notifyProfileSaved();
  };

  const saveVolunteerProfile = () => {
    const previousName = volunteerProfile.fullName;
    if (!volunteerProfileDraft.fullName.trim()) {
      setProfileToast(translateText('Full Name is required.'));
      return;
    }
    setVolunteerProfile(volunteerProfileDraft);
    setRequestsList(current => current.map(request =>
      request.volunteer === previousName
        ? { ...request, volunteer: volunteerProfileDraft.fullName }
        : request
    ));
    setIsEditingVolunteerProfile(false);
    setCustomSkillInput('');
    notifyProfileSaved();
  };

  const renderSeniorProfile = () => (
    <div className="space-y-4 px-5 py-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-sans">{translateText('Profile & Settings')}</h1>
        {!isEditingSeniorProfile ? (
          <button
            type="button"
            onClick={() => {
              setSeniorProfileDraft({ ...seniorProfile });
              setIsEditingSeniorProfile(true);
            }}
            className="shrink-0 rounded-xl bg-blue-800 px-3 py-2 text-xs font-bold text-white hover:bg-blue-900"
          >
            {translateText('Edit Profile')}
          </button>
        ) : (
          <div className="flex gap-1.5">
            <button type="button" onClick={saveSeniorProfile} className="whitespace-nowrap rounded-xl bg-blue-800 px-3 py-2 text-xs font-bold text-white hover:bg-blue-900">
              {translateText('Save Changes')}
            </button>
            <button
              type="button"
              onClick={() => {
                setSeniorProfileDraft({ ...seniorProfile });
                setIsEditingSeniorProfile(false);
              }}
              className="whitespace-nowrap rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {translateText('Cancel')}
            </button>
          </div>
        )}
      </div>
      {profileToast && (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
          {profileToast}
        </p>
      )}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-900">
          {seniorProfile.fullName.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()}
        </div>
        <h2 className="mt-3 text-base font-bold text-slate-900">{translateText(seniorProfile.fullName)}</h2>
        <p className="mt-1 text-xs text-slate-500">
          {translateText('CareBridge member')} · {seniorProfile.neighborhood || translateText('Location not provided')}
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">{translateText('Personal Details')}</h3>
        {isEditingSeniorProfile ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              {renderProfileInput('Full Name', seniorProfileDraft.fullName, value => setSeniorProfileDraft(current => ({ ...current, fullName: value })))}
              {renderProfileInput('Age', seniorProfileDraft.age, value => setSeniorProfileDraft(current => ({ ...current, age: value })), 'number')}
              {renderProfileInput('Neighborhood / Location', seniorProfileDraft.neighborhood, value => setSeniorProfileDraft(current => ({ ...current, neighborhood: value })))}
              {renderProfileInput('Phone Number', seniorProfileDraft.phone, value => setSeniorProfileDraft(current => ({ ...current, phone: value })), 'tel')}
            </div>
            {renderProfileInput('Bio / About Me', seniorProfileDraft.bio, value => setSeniorProfileDraft(current => ({ ...current, bio: value })), 'text', true)}
            {renderProfileInput('Emergency Contact', seniorProfileDraft.emergencyContact, value => setSeniorProfileDraft(current => ({ ...current, emergencyContact: value })))}
            {renderProfileInput('Preferences', seniorProfileDraft.preferences, value => setSeniorProfileDraft(current => ({ ...current, preferences: value })), 'text', true)}
          </div>
        ) : (
          <dl className="space-y-2 text-sm">
            {[
              ['Age', seniorProfile.age],
              ['Neighborhood / Location', seniorProfile.neighborhood],
              ['Phone Number', seniorProfile.phone],
              ['Bio / About Me', seniorProfile.bio],
              ['Emergency Contact', seniorProfile.emergencyContact],
              ['Preferences', seniorProfile.preferences],
            ].map(([label, value]) => (
              <div key={label} className="border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                <dt className="text-xs font-semibold text-slate-500">{translateText(label)}</dt>
                <dd className="mt-0.5 break-words text-slate-800">{value || translateText('Not provided')}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{translateText('Accessibility & Actions')}</h3>
        
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Type className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{t('largeText')}</p>
              <p className="text-[11px] text-slate-400">{translateText('Easier reading for seniors')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLargeFont(prev => !prev)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${largeFont ? 'bg-blue-700' : 'bg-slate-200'}`}
          >
            <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${largeFont ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <div>
            <p className="text-sm font-semibold text-slate-800">{t('language')}</p>
            <p className="text-[11px] text-slate-400">{translateText('English / Ελληνικά')}</p>
          </div>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
            <button type="button" onClick={() => setLanguage('en')} className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${language === 'en' ? 'bg-white text-blue-800 shadow' : 'text-slate-500'}`}>EN</button>
            <button type="button" onClick={() => setLanguage('el')} className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${language === 'el' ? 'bg-white text-blue-800 shadow' : 'text-slate-500'}`}>EL</button>
          </div>
        </div>

        <button type="button" onClick={() => { setRole('assistant'); setActiveTab('home'); }} className="flex w-full items-center justify-between rounded-xl bg-blue-50 p-3 text-left text-sm font-bold text-blue-800">
          <span>{translateText('Switch to Volunteer view')}</span>
          <ChevronRight className="h-4 w-4" />
        </button>

        <div className="border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setShowWelcome(true)}
            className="flex w-full items-center justify-between rounded-xl bg-rose-50 p-3 text-left text-sm font-bold text-rose-600 hover:bg-rose-100 transition"
          >
            <span className="flex items-center gap-2.5">
              <LogOut className="h-4 w-4 text-rose-600" /> {translateText('Logout (Home Screen)')}
            </span>
            <ChevronRight className="h-4 w-4 text-rose-400" />
          </button>
        </div>
      </section>

    </div>
  );

  const renderAssistantProfile = () => (
    <div className="space-y-4 px-5 py-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-sans">{translateText('Profile & Settings')}</h1>
        {!isEditingVolunteerProfile ? (
          <button
            type="button"
            onClick={() => {
              setVolunteerProfileDraft({ ...volunteerProfile, skills: [...volunteerProfile.skills] });
              setIsEditingVolunteerProfile(true);
            }}
            className="shrink-0 rounded-xl bg-blue-800 px-3 py-2 text-xs font-bold text-white hover:bg-blue-900"
          >
            {translateText('Edit Profile')}
          </button>
        ) : (
          <div className="flex gap-1.5">
            <button type="button" onClick={saveVolunteerProfile} className="whitespace-nowrap rounded-xl bg-blue-800 px-3 py-2 text-xs font-bold text-white hover:bg-blue-900">
              {translateText('Save Changes')}
            </button>
            <button
              type="button"
              onClick={() => {
                setVolunteerProfileDraft({ ...volunteerProfile, skills: [...volunteerProfile.skills] });
                setCustomSkillInput('');
                setIsEditingVolunteerProfile(false);
              }}
              className="whitespace-nowrap rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {translateText('Cancel')}
            </button>
          </div>
        )}
      </div>
      {profileToast && (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
          {profileToast}
        </p>
      )}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-900">
          {volunteerProfile.fullName.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()}
        </div>
        <h2 className="mt-3 text-base font-bold text-slate-900">{translateText(volunteerProfile.fullName)}</h2>
        <p className="mt-1 text-xs font-medium text-blue-700">
          {translateText('Student Volunteer')} · {volunteerProfile.neighborhood || translateText('Location not provided')}
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">{translateText('Personal Details')}</h3>
        {isEditingVolunteerProfile ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              {renderProfileInput('Full Name', volunteerProfileDraft.fullName, value => setVolunteerProfileDraft(current => ({ ...current, fullName: value })))}
              {renderProfileInput('Age', volunteerProfileDraft.age, value => setVolunteerProfileDraft(current => ({ ...current, age: value })), 'number')}
              {renderProfileInput('Neighborhood / Location', volunteerProfileDraft.neighborhood, value => setVolunteerProfileDraft(current => ({ ...current, neighborhood: value })))}
              {renderProfileInput('Phone Number', volunteerProfileDraft.phone, value => setVolunteerProfileDraft(current => ({ ...current, phone: value })), 'tel')}
            </div>
            {renderProfileInput('Bio / About Me', volunteerProfileDraft.bio, value => setVolunteerProfileDraft(current => ({ ...current, bio: value })), 'text', true)}
            {renderProfileInput('Availability', volunteerProfileDraft.availability, value => setVolunteerProfileDraft(current => ({ ...current, availability: value })))}
          </div>
        ) : (
          <dl className="space-y-2 text-sm">
            {[
              ['Age', volunteerProfile.age],
              ['Neighborhood / Location', volunteerProfile.neighborhood],
              ['Phone Number', volunteerProfile.phone],
              ['Bio / About Me', volunteerProfile.bio],
              ['Availability', volunteerProfile.availability],
            ].map(([label, value]) => (
              <div key={label} className="border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                <dt className="text-xs font-semibold text-slate-500">{translateText(label)}</dt>
                <dd className="mt-0.5 break-words text-slate-800">{value || translateText('Not provided')}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{translateText('Skills & Areas of Help')}</h3>
          <p className="mt-0.5 text-[11px] text-slate-500">{translateText('Select the help you can offer. These skills appear on your public profile.')}</p>
        </div>

        {isEditingVolunteerProfile ? (
          <>
            <div className="flex flex-wrap gap-2">
              {coreVolunteerSkills.map(skill => {
                const selected = volunteerProfileDraft.skills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleVolunteerSkill(skill)}
                    className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                      selected
                        ? 'border-blue-700 bg-blue-800 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50'
                    }`}
                  >
                    {translateText(skill)}
                  </button>
                );
              })}
            </div>
            <form onSubmit={addCustomVolunteerSkill} className="flex gap-2">
              <input
                type="text"
                value={customSkillInput}
                onChange={event => setCustomSkillInput(event.target.value)}
                placeholder={translateText('+ Add custom skill...')}
                aria-label={translateText('Custom skill')}
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
              <button type="submit" disabled={!customSkillInput.trim()} className="rounded-xl bg-blue-800 px-4 py-2 text-sm font-bold text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50">
                {translateText('Add')}
              </button>
            </form>
            <div className="flex flex-wrap gap-2">
              {volunteerProfileDraft.skills.filter(skill => !coreVolunteerSkills.includes(skill)).map(skill => (
                <span key={skill} className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-800">
                  {skill}
                  <button
                    type="button"
                    onClick={() => toggleVolunteerSkill(skill)}
                    aria-label={`${translateText('Remove skill')} ${skill}`}
                    className="rounded-full p-0.5 hover:bg-violet-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-wrap gap-2">
            {volunteerProfile.skills.length > 0 ? volunteerProfile.skills.map(skill => (
              <span key={skill} className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800">{translateText(skill)}</span>
            )) : (
              <p className="text-sm text-slate-500">{translateText('No skills selected yet.')}</p>
            )}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{translateText('Account Actions')}</h3>
        <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
          <p className="text-sm font-bold text-slate-800">{t('language')}</p>
          <div className="flex gap-1">
            <button type="button" onClick={() => setLanguage('en')} className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${language === 'en' ? 'bg-blue-100 text-blue-800' : 'text-slate-500'}`}>EN</button>
            <button type="button" onClick={() => setLanguage('el')} className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${language === 'el' ? 'bg-blue-100 text-blue-800' : 'text-slate-500'}`}>EL</button>
          </div>
        </div>
        <button type="button" onClick={() => { setRole('senior'); setActiveTab('home'); }} className="flex w-full items-center justify-between rounded-xl bg-blue-50 p-3 text-left text-sm font-bold text-blue-800">
          <span>{translateText('Switch to Elderly view')}</span>
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setShowWelcome(true)}
          className="flex w-full items-center justify-between rounded-xl bg-rose-50 p-3 text-left text-sm font-bold text-rose-600 hover:bg-rose-100 transition"
        >
          <span className="flex items-center gap-2.5">
            <LogOut className="h-4 w-4 text-rose-600" /> {translateText('Logout (Home Screen)')}
          </span>
          <ChevronRight className="h-4 w-4 text-rose-400" />
        </button>
      </section>
    </div>
  );

  const seniorTabs: { id: Tab; label: string; icon: LucideIcon }[] = [
    { id: 'home', label: translateText('Book'), icon: Home },
    { id: 'visits', label: translateText('My Visits'), icon: CalendarCheck },
    { id: 'chat', label: translateText('Chat'), icon: MessageCircle },
    { id: 'profile', label: translateText('Profile'), icon: UserRound },
  ];

  const assistantTabs: { id: Tab; label: string; icon: LucideIcon }[] = [
    { id: 'home', label: translateText('Feed'), icon: Home },
    { id: 'visits', label: translateText('My Visits'), icon: CalendarCheck },
    { id: 'chat', label: translateText('Chat'), icon: MessageCircle },
    { id: 'profile', label: translateText('Profile'), icon: UserRound },
  ];

  const currentTabs = role === 'senior' ? seniorTabs : assistantTabs;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-200 p-0 font-sans sm:p-6">
      <div className={`relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-slate-50 shadow-2xl sm:h-[850px] sm:rounded-[36px] sm:border-[8px] sm:border-slate-900 ${largeFont ? 'text-[17px]' : ''}`}>
        {onboardingStep !== null && (
          <div
            className="absolute inset-0 z-[90] flex items-end bg-slate-950/60 p-4 pb-6 sm:items-center"
            role="dialog"
            aria-modal="true"
            aria-label={translateText('CareBridge walkthrough')}
          >
            <section className="max-h-[90dvh] w-full overflow-y-auto rounded-3xl bg-white p-5 text-left shadow-2xl">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wide text-blue-800">
                  {translateText(`Step ${onboardingStep + 1} of 3`)}
                </p>
                <button
                  type="button"
                  onClick={finishOnboarding}
                  className="rounded-lg px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100"
                >
                  {translateText('Skip tour')}
                </button>
              </div>

              {onboardingStep === 0 && (
                <div className="mt-4">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-800">
                    <Heart className="h-6 w-6 fill-current" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{translateText('How CareBridge helps')}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {translateText('CareBridge connects older adults who need everyday help with local student volunteers.')}
                  </p>
                  <p className="mt-3 rounded-xl bg-blue-50 p-3 text-sm leading-relaxed text-blue-900">
                    {translateText('Ask for groceries, a clinic escort, technology help, or companionship.')}
                  </p>
                </div>
              )}

              {onboardingStep === 1 && (
                <div className="mt-4">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                    <UsersRound className="h-6 w-6" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{translateText('How to use the app')}</h2>
                  <div className="mt-3 space-y-2">
                    <p className="rounded-xl border border-slate-200 p-3 text-sm leading-relaxed text-slate-700">
                      {translateText('Elderly users: choose a task, set the visit day and time, add notes, and post the request.')}
                    </p>
                    <p className="rounded-xl border border-slate-200 p-3 text-sm leading-relaxed text-slate-700">
                      {translateText('Volunteers: browse the Feed, review a request, and accept a visit you can help with.')}
                    </p>
                  </div>
                </div>
              )}

              {onboardingStep === 2 && (
                <div className="mt-4">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-800">
                    <SlidersHorizontal className="h-6 w-6" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{translateText('Switch roles any time')}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {translateText('Use the role buttons in the top bar to switch between Elderly and Student Volunteer views. Your requests and visit progress are shared between the two demo views.')}
                  </p>
                </div>
              )}

              <div className="mt-5 flex gap-2">
                {onboardingStep > 0 && (
                  <button
                    type="button"
                    onClick={() => setOnboardingStep(step => step === null ? null : step - 1)}
                    className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  >
                    {translateText('Back')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={continueOnboarding}
                  className="flex-1 rounded-xl bg-blue-800 py-3 text-sm font-bold text-white hover:bg-blue-900"
                >
                  {translateText(onboardingStep === 2 ? 'Enter CareBridge' : 'Continue')}
                </button>
              </div>
            </section>
          </div>
        )}

        {showWelcome ? (
          renderWelcomeScreen()
        ) : (
          <>
            <header className="z-10 flex shrink-0 items-center justify-between bg-white px-5 pb-3 pt-[max(14px,env(safe-area-inset-top))]">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-800 text-white">
                  <Heart className="h-5 w-5 fill-white" />
                </span>
                <div>
                  <span className="block text-sm font-extrabold tracking-tight text-slate-900">CareBridge</span>
                  <span className="block text-[10px] text-slate-500">{translateText(role === 'senior' ? 'Senior View' : 'Assistant View')}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={speakScreen} aria-label={t('voice')} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                  <Volume2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowNotifications(prev => !prev)}
                  aria-label={t('notifications')}
                  className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100"
                >
                  <Bell className="h-5 w-5" />
                  {notifications.some(item => item.unread && (item.audience === 'all' || item.audience === role)) && (
                    <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-rose-500" />
                  )}
                </button>
                {role === 'senior' ? (
                  <>
                    <button type="button" onClick={() => setRole('assistant')} className={`rounded-full border border-blue-200 bg-blue-50 px-2 py-2 text-[10px] font-bold text-blue-800 ${onboardingStep === 2 ? 'ring-4 ring-violet-300 ring-offset-1' : ''}`}>
                      {t('volunteer')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSosModal(true)}
                      aria-label={translateText('Emergency SOS')}
                      className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-rose-600 px-3 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-rose-700 active:scale-95"
                    >
                      <AlertTriangle className="h-4 w-4" /> SOS
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setRole('senior')} className={`rounded-full border border-blue-200 bg-blue-50 px-2.5 py-2 text-[10px] font-bold text-blue-800 ${onboardingStep === 2 ? 'ring-4 ring-violet-300 ring-offset-1' : ''}`}>
                    {t('elderly')}
                  </button>
                )}
              </div>
            </header>

            {showNotifications && (
              <div className="absolute right-3 top-[62px] z-[70] w-[calc(100%-24px)] max-w-sm rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="font-bold text-slate-900">{t('notifications')}</h3>
                  <button
                    type="button"
                    onClick={() => setNotifications(prev => prev.map(item =>
                      item.audience === 'all' || item.audience === role
                        ? { ...item, unread: false }
                        : item
                    ))}
                    className="text-xs font-bold text-blue-700"
                  >
                    {t('markRead')}
                  </button>
                </div>
                <div className="max-h-64 space-y-2 overflow-y-auto pt-2">
                  {notifications.filter(item => item.audience === 'all' || item.audience === role).map(item => (
                    <div key={item.id} className={`rounded-xl p-3 ${item.unread ? 'bg-blue-50 border border-blue-100' : 'bg-slate-50'}`}>
                      <p className="text-sm font-bold text-slate-900">{translateText(item.title)}</p>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">{translateText(item.text)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {acceptSuccess && (
              <div role="status" className="absolute left-1/2 top-20 z-[80] w-[calc(100%-32px)] -translate-x-1/2 rounded-2xl bg-emerald-700 p-4 text-center text-sm font-bold text-white shadow-xl">
                <CheckCircle2 className="mx-auto mb-1 h-6 w-6" />
                {t('acceptSuccess')}
              </div>
            )}

            {showSosModal && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
                <div className="w-full max-w-xs rounded-3xl bg-white p-5 text-center shadow-2xl space-y-3">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                    <AlertTriangle className="h-7 w-7" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{translateText('Emergency Alert')}</h3>
                  <p className="text-xs text-slate-500">
                    {language === 'el'
                      ? `Να επικοινωνήσουμε με την επαφή έκτακτης ανάγκης (${seniorProfile.emergencyContact || 'Δεν έχει οριστεί επαφή'});`
                      : `Contact emergency contact (${seniorProfile.emergencyContact || 'No contact provided'})?`}
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowSosModal(false)}
                      className="rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      {translateText('Cancel')}
                    </button>
                    <button
                      type="button"
                      onClick={() => { alert(translateText('Emergency contact notified!')); setShowSosModal(false); }}
                      className="rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      {translateText('Call Now')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {pendingAcceptance && (
              <div className="absolute inset-0 z-[65] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                <section role="dialog" aria-modal="true" aria-labelledby="accept-title" className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl">
                  <div className="text-center">
                    <CalendarCheck className="mx-auto h-10 w-10 text-blue-700" />
                    <h2 id="accept-title" className="mt-2 text-xl font-bold text-slate-900">{t('acceptConfirm')}</h2>
                  </div>
                  <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="font-bold text-slate-900">{translateText(pendingAcceptance.seniorName)}</p>
                    <p className="mt-1">{pendingAcceptance.tasks.map(translateText).join(', ')}</p>
                    <p className="mt-2 flex items-center gap-1"><Clock3 className="h-4 w-4" /> {translateText(pendingAcceptance.day)} · {translateTime(pendingAcceptance.time)}</p>
                    <p className="mt-1">{translateText(pendingAcceptance.distance)}</p>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setPendingAcceptance(null)} className="rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600">
                      {translateText('Cancel')}
                    </button>
                    <button type="button" onClick={() => { acceptRequest(pendingAcceptance.id); setPendingAcceptance(null); }} className="rounded-xl bg-blue-800 py-3 text-sm font-bold text-white">
                      {t('acceptVisit')}
                    </button>
                  </div>
                </section>
              </div>
            )}

            {showVolunteerProfile && (
              <div className="absolute inset-0 z-[65] flex items-end sm:items-center justify-center bg-slate-950/60 p-0 sm:p-4 backdrop-blur-sm">
                <section role="dialog" aria-modal="true" aria-labelledby="volunteer-profile-title" className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-900">
                        {volunteerProfile.fullName.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h2 id="volunteer-profile-title" className="text-lg font-bold text-slate-900">{translateText(volunteerProfile.fullName)}</h2>
                        <p className="text-xs font-medium text-slate-600">
                          {translateText('Student Volunteer')}
                          {volunteerProfile.age && ` · ${volunteerProfile.age}`}
                          {volunteerProfile.neighborhood && ` · ${translateText(volunteerProfile.neighborhood)}`}
                        </p>
                      </div>
                    </div>
                    <button type="button" onClick={() => setShowVolunteerProfile(false)} aria-label={translateText('Close')} className="rounded-full p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
                  </div>
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    <ShieldCheck className="h-5 w-5 shrink-0" />
                    <span><strong>{translateText('Demonstration status:')}</strong> {translateText('student verification is not connected to a real backend.')}</span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-700">
                    {translateText(volunteerProfile.bio)}
                  </p>
                  <p className="mt-2 text-xs text-slate-600">
                    <strong>{translateText('Availability')}:</strong> {volunteerProfile.availability || translateText('Not provided')}
                  </p>
                  <p className="mt-3 rounded-xl bg-slate-100 p-3 text-xs leading-relaxed text-slate-600">
                    {translateText('Reviews and visit statistics are sample demonstration data and have not been verified.')}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-slate-50 p-3 text-center"><p className="text-xl font-bold text-slate-900">14</p><p className="text-xs text-slate-500">{translateText('Sample visits')}</p></div>
                    <div className="rounded-xl bg-slate-50 p-3 text-center"><p className="flex justify-center items-center gap-1 text-xl font-bold text-slate-900"><Star className="h-5 w-5 fill-amber-400 text-amber-400" />4.8</p><p className="text-xs text-slate-500">{translateText('Sample rating')}</p></div>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">{translateText('Skills')}</h3>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                      {volunteerProfile.skills.length > 0 ? volunteerProfile.skills.map(skill => (
                        <span key={skill} className="rounded-full bg-blue-50 px-3 py-2 text-blue-800">{translateText(skill)}</span>
                      )) : (
                        <p className="text-xs text-slate-500">{translateText('No skills selected yet.')}</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">{translateText('Reviews')}</h3>
                    <blockquote className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm text-slate-700">“{translateText('Very patient and helpful with my tablet.')}”</blockquote>
                    <blockquote className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm text-slate-700">“{translateText('Arrived on time and was kind to me.')}”</blockquote>
                  </div>
                  <button type="button" onClick={() => setShowVolunteerProfile(false)} className="mt-5 w-full rounded-xl bg-blue-800 py-3 text-sm font-bold text-white">
                    {translateText('Close profile')}
                  </button>
                </section>
              </div>
            )}

            {selectedDetailRequest && (
              <div className="absolute inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4 backdrop-blur-sm">
                <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-3">
                      <span className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white ${selectedDetailRequest.color}`}>
                        {selectedDetailRequest.initials}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{translateText(selectedDetailRequest.seniorName)}</h3>
                        <p className="text-xs text-blue-700 font-semibold">{selectedDetailRequest.tasks.map(translateText).join(', ')}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedDetailRequest(null)}
                      className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="space-y-3 text-xs text-slate-600">
                    <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="flex items-center gap-1 font-semibold text-slate-700">
                        <Clock3 className="h-4 w-4 text-blue-700" /> {translateText(selectedDetailRequest.day)} {language === 'el' ? 'στις' : 'at'} {translateTime(selectedDetailRequest.time)}
                      </span>
                      <span className="font-semibold text-slate-500">{translateText(selectedDetailRequest.distance)}</span>
                    </div>

                    <div>
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{translateText('Notes from Senior')}</h4>
                      <p className="rounded-xl bg-blue-50/50 border border-blue-100 p-3 text-slate-800 leading-relaxed font-medium">
                        "{translateText(selectedDetailRequest.description || 'No special notes.')}"
                      </p>
                    </div>

                    <div>
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">{translateText('Smart Match Reasons')}</h4>
                      <div className="space-y-1">
                        {calculateMatch(selectedDetailRequest).reasons.map((reason, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-slate-700 font-medium">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-600 shrink-0" />
                            {translateText(reason)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDetailRequest(null)}
                      className="rounded-xl border border-slate-200 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      {translateText('Close')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingAcceptance(selectedDetailRequest)}
                      className="rounded-xl bg-blue-800 py-3 text-xs font-bold text-white shadow-md hover:bg-blue-900"
                    >
                      {t('acceptVisit')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
              {activeTab === 'home' && (role === 'senior' ? renderSeniorHome() : renderAssistantHome())}
              {activeTab === 'visits' && (role === 'senior' ? renderSeniorVisits() : renderAssistantVisits())}
              {activeTab === 'chat' && (currentContact ? renderConversation() : renderInbox())}
              {activeTab === 'profile' && (role === 'senior' ? renderSeniorProfile() : renderAssistantProfile())}
            </div>

            {renderCalendarModal()}

            <nav aria-label={translateText('Main navigation')} className="z-10 grid shrink-0 grid-cols-4 border-t border-slate-200 bg-white px-2 pb-[max(10px,env(safe-area-inset-bottom))] pt-2">
              {currentTabs.map(item => {
                const Icon = item.icon;
                const selected = activeTab === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      if (item.id !== 'chat') setActiveConversation(null);
                    }}
                    className={`flex flex-col items-center gap-1 rounded-xl py-1.5 transition ${selected ? 'text-blue-800 font-bold' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    <Icon className={`h-5 w-5 ${selected ? 'stroke-[2.5]' : ''}`} />
                    <span className="text-[10px]">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </>
        )}
      </div>
    </main>
  );
}