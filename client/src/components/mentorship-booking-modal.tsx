import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  CalendarIcon, Clock, DollarSign, Video, User, Star, 
  CreditCard, CheckCircle, AlertCircle
} from "lucide-react";
import { format, addDays, setHours, setMinutes } from "date-fns";
import { cn } from "@/lib/utils";
import { createMentorshipSession, MentorshipSession } from "@/lib/firestore";
import { FirestoreUser } from "@/lib/firestore";
import { Timestamp } from "firebase/firestore";

interface MentorshipBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  mentor: FirestoreUser;
  user: FirestoreUser;
  onSessionBooked?: (session: MentorshipSession) => void;
}

const sessionTypes = [
  {
    id: "career-guidance",
    title: "Career Guidance",
    duration: 30,
    price: 50,
    description: "Get personalized advice on your career path and growth opportunities"
  },
  {
    id: "resume-review",
    title: "Resume Review & Feedback",
    duration: 45,
    price: 75,
    description: "Detailed review of your resume with actionable improvement suggestions"
  },
  {
    id: "interview-prep",
    title: "Interview Preparation",
    duration: 60,
    price: 100,
    description: "Mock interviews and preparation for specific company roles"
  },
  {
    id: "industry-insights",
    title: "Industry Insights",
    duration: 45,
    price: 80,
    description: "Learn about industry trends, requirements, and insider knowledge"
  }
];

export default function MentorshipBookingModal({ 
  isOpen, 
  onClose, 
  mentor, 
  user,
  onSessionBooked 
}: MentorshipBookingModalProps) {
  const { toast } = useToast();
  const [selectedSessionType, setSelectedSessionType] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [step, setStep] = useState<"select" | "schedule" | "payment" | "confirmation">("select");
  const [isBooking, setIsBooking] = useState(false);
  const [bookedSession, setBookedSession] = useState<MentorshipSession | null>(null);

  const selectedType = sessionTypes.find(type => type.id === selectedSessionType);

  // Generate available time slots
  const timeSlots = [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
    "17:00", "17:30", "18:00", "18:30"
  ];

  const handleSessionTypeSelect = (typeId: string) => {
    setSelectedSessionType(typeId);
    setStep("schedule");
  };

  const handleScheduleNext = () => {
    if (!selectedDate || !selectedTime) {
      toast({
        title: "Missing Information",
        description: "Please select both date and time for your session.",
        variant: "destructive",
      });
      return;
    }
    setStep("payment");
  };

  const handleBookSession = async () => {
    if (!selectedType || !selectedDate || !selectedTime) return;

    setIsBooking(true);
    try {
      // Create scheduled date with time
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const scheduledDateTime = setMinutes(setHours(selectedDate, hours), minutes);
      
      const sessionData = {
        mentorId: mentor.uid,
        mentorName: mentor.displayName,
        mentorEmail: mentor.email,
        menteeId: user.uid,
        menteeName: user.displayName,
        menteeEmail: user.email,
        title: selectedType.title,
        description: selectedType.description,
        duration: selectedType.duration,
        price: selectedType.price,
        scheduledAt: Timestamp.fromDate(scheduledDateTime),
        status: "pending" as const,
        paymentStatus: "pending" as const,
        notes: notes.trim() || undefined,
      };

      const sessionId = await createMentorshipSession(sessionData);
      
      const newSession: MentorshipSession = {
        ...sessionData,
        id: sessionId,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      setBookedSession(newSession);
      setStep("confirmation");
      
      toast({
        title: "Session Booked Successfully!",
        description: `Your ${selectedType.title} session has been scheduled with ${mentor.displayName}.`,
      });

      onSessionBooked?.(newSession);
    } catch (error) {
      console.error("Error booking session:", error);
      toast({
        title: "Booking Failed",
        description: "There was an error booking your session. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsBooking(false);
    }
  };

  const resetModal = () => {
    setSelectedSessionType("");
    setSelectedDate(undefined);
    setSelectedTime("");
    setNotes("");
    setStep("select");
    setBookedSession(null);
    setIsBooking(false);
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Video className="h-5 w-5 text-blue-600" />
            Book Mentorship Session
          </DialogTitle>
          <DialogDescription>
            Schedule a 1-on-1 video call with {mentor.displayName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Mentor Info */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{mentor.displayName}</h3>
                  <p className="text-sm text-gray-600">{mentor.designation} at {mentor.company}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <span className="text-xs text-gray-500">4.9 (127 reviews)</span>
                  </div>
                </div>
                <Badge variant="secondary">Verified Mentor</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Step Content */}
          {step === "select" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Choose Session Type</h3>
              <div className="grid gap-4">
                {sessionTypes.map((type) => (
                  <Card 
                    key={type.id} 
                    className={cn(
                      "cursor-pointer transition-all hover:shadow-md border-2",
                      selectedSessionType === type.id ? "border-blue-500 bg-blue-50" : "border-gray-200"
                    )}
                    onClick={() => handleSessionTypeSelect(type.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium">{type.title}</h4>
                          <p className="text-sm text-gray-600 mt-1">{type.description}</p>
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex items-center gap-1 text-sm text-gray-600">
                              <Clock className="h-4 w-4" />
                              {type.duration} mins
                            </div>
                            <div className="flex items-center gap-1 text-sm font-medium text-green-600">
                              <DollarSign className="h-4 w-4" />
                              ${type.price}
                            </div>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          Select
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {step === "schedule" && selectedType && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Schedule Your Session</h3>
                <Button variant="outline" size="sm" onClick={() => setStep("select")}>
                  Change Type
                </Button>
              </div>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="font-medium">{selectedType.title}</span>
                    </div>
                    <Badge variant="outline">{selectedType.duration} mins</Badge>
                    <Badge variant="outline">${selectedType.price}</Badge>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label>Select Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !selectedDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        disabled={(date) => date < new Date() || date > addDays(new Date(), 30)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-3">
                  <Label>Select Time</Label>
                  <Select value={selectedTime} onValueChange={setSelectedTime}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose time slot" />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots.map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Additional Notes (Optional)</Label>
                <Textarea
                  placeholder="Any specific topics you'd like to discuss or questions you have..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-[80px]"
                />
              </div>

              <Button onClick={handleScheduleNext} className="w-full" disabled={!selectedDate || !selectedTime}>
                Continue to Payment
              </Button>
            </div>
          )}

          {step === "payment" && selectedType && selectedDate && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Payment & Confirmation</h3>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Session Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span>Session Type:</span>
                    <span className="font-medium">{selectedType.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Duration:</span>
                    <span>{selectedType.duration} minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Date & Time:</span>
                    <span>{format(selectedDate, "PPP")} at {selectedTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Mentor:</span>
                    <span>{mentor.displayName}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total:</span>
                    <span>${selectedType.price}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-yellow-200 bg-yellow-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-800">Payment Integration Coming Soon</h4>
                      <p className="text-sm text-yellow-700 mt-1">
                        For now, your session will be booked as pending. Payment integration with Stripe will be available soon.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep("schedule")} className="flex-1">
                  Back to Schedule
                </Button>
                <Button onClick={handleBookSession} disabled={isBooking} className="flex-1">
                  {isBooking ? "Booking..." : "Book Session"}
                </Button>
              </div>
            </div>
          )}

          {step === "confirmation" && bookedSession && (
            <div className="space-y-4 text-center">
              <div className="flex justify-center">
                <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-green-800">Session Booked Successfully!</h3>
                <p className="text-gray-600 mt-1">
                  Your mentorship session has been scheduled with {mentor.displayName}
                </p>
              </div>

              <Card>
                <CardContent className="p-4 space-y-2">
                  <div className="flex justify-between">
                    <span>Session ID:</span>
                    <span className="font-mono text-sm">{bookedSession.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Date & Time:</span>
                    <span>{format(bookedSession.scheduledAt.toDate(), "PPP 'at' p")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Duration:</span>
                    <span>{bookedSession.duration} minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <Badge variant="outline">Pending Confirmation</Badge>
                  </div>
                </CardContent>
              </Card>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">What's Next?</h4>
                <ul className="text-sm text-blue-700 space-y-1 text-left">
                  <li>• You'll receive a confirmation email shortly</li>
                  <li>• The mentor will confirm your session request</li>
                  <li>• A video call link will be sent before the session</li>
                  <li>• You can reschedule up to 24 hours before the session</li>
                </ul>
              </div>

              <Button onClick={handleClose} className="w-full">
                Done
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}