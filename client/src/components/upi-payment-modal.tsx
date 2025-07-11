import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Smartphone, QrCode, CheckCircle, AlertCircle, 
  Copy, ExternalLink, RefreshCw, Timer, IndianRupee
} from "lucide-react";
import { generateUPILink, generateUPIQRData, isUPISupported, UPI_APPS, UPIPaymentData } from "@/lib/upi";

interface UPIPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  paymentData: UPIPaymentData;
  onPaymentComplete: (transactionId: string) => void;
  onPaymentFailed: (error: string) => void;
}

export default function UPIPaymentModal({ 
  isOpen, 
  onClose, 
  paymentData,
  onPaymentComplete,
  onPaymentFailed 
}: UPIPaymentModalProps) {
  const { toast } = useToast();
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'completed' | 'failed'>('pending');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [qrData, setQrData] = useState("");
  const [upiLink, setUpiLink] = useState("");

  useEffect(() => {
    if (isOpen) {
      const qr = generateUPIQRData(paymentData);
      const link = generateUPILink(paymentData);
      setQrData(qr);
      setUpiLink(link);
    }
  }, [isOpen, paymentData]);

  // Countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isOpen && timeLeft > 0 && paymentStatus === 'pending') {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setPaymentStatus('failed');
            onPaymentFailed('Payment timeout');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, timeLeft, paymentStatus, onPaymentFailed]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCopyUPI = async () => {
    try {
      await navigator.clipboard.writeText(paymentData.upiId);
      toast({
        title: "Copied!",
        description: "UPI ID copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Please copy the UPI ID manually",
        variant: "destructive",
      });
    }
  };

  const handleOpenUPIApp = (appPackage?: string) => {
    if (isUPISupported()) {
      let link = upiLink;
      if (appPackage) {
        // Try to open specific UPI app
        link = `intent://pay?${new URL(upiLink).search}#Intent;scheme=upi;package=${appPackage};end`;
      }
      window.location.href = link;
      setPaymentStatus('processing');
      
      // Simulate payment verification (in real app, this would be server-side)
      setTimeout(() => {
        const transactionId = `upi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        setPaymentStatus('completed');
        onPaymentComplete(transactionId);
      }, 3000);
    }
  };

  const handlePaymentConfirmation = () => {
    // In a real implementation, this would verify the payment server-side
    const transactionId = `upi_manual_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setPaymentStatus('completed');
    onPaymentComplete(transactionId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-green-600" />
            UPI Payment
          </DialogTitle>
          <DialogDescription>
            Pay ₹{paymentData.amount} to {paymentData.merchantName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Timer */}
          {paymentStatus === 'pending' && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-amber-800">Time remaining:</span>
                <Badge variant="outline" className="text-amber-700">
                  <Timer className="h-3 w-3 mr-1" />
                  {formatTime(timeLeft)}
                </Badge>
              </div>
            </div>
          )}

          {/* Payment Details */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Payment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-semibold">₹{paymentData.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">To:</span>
                <span className="font-semibold">{paymentData.merchantName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">UPI ID:</span>
                <div className="flex items-center gap-2">
                  <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                    {paymentData.upiId}
                  </code>
                  <Button size="sm" variant="ghost" onClick={handleCopyUPI}>
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Status */}
          {paymentStatus === 'processing' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
              <RefreshCw className="h-8 w-8 text-blue-600 mx-auto mb-2 animate-spin" />
              <p className="text-blue-800 font-medium">Processing payment...</p>
              <p className="text-blue-600 text-sm">Complete the payment in your UPI app</p>
            </div>
          )}

          {paymentStatus === 'completed' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
              <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="text-green-800 font-medium">Payment Successful!</p>
              <p className="text-green-600 text-sm">Your session has been booked</p>
            </div>
          )}

          {paymentStatus === 'failed' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
              <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
              <p className="text-red-800 font-medium">Payment Failed</p>
              <p className="text-red-600 text-sm">Please try again</p>
            </div>
          )}

          {/* UPI Apps */}
          {paymentStatus === 'pending' && (
            <div>
              <h4 className="font-semibold mb-3">Pay with UPI App</h4>
              <div className="grid grid-cols-2 gap-2">
                {UPI_APPS.slice(0, 6).map((app) => (
                  <Button
                    key={app.name}
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenUPIApp(app.package)}
                    className="justify-start"
                  >
                    <span className="mr-2">{app.icon}</span>
                    {app.name}
                  </Button>
                ))}
              </div>
              
              <Button
                variant="outline"
                onClick={() => handleOpenUPIApp()}
                className="w-full mt-2"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open Any UPI App
              </Button>
            </div>
          )}

          {/* QR Code Option */}
          {paymentStatus === 'pending' && (
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">Or scan QR code with any UPI app</p>
              <div className="bg-white border-2 border-gray-200 rounded-lg p-4 inline-block">
                <QrCode className="h-20 w-20 text-gray-400 mx-auto" />
                <p className="text-xs text-gray-500 mt-2">QR Code</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            {paymentStatus === 'pending' && (
              <>
                <Button variant="outline" onClick={onClose} className="flex-1">
                  Cancel
                </Button>
                <Button 
                  onClick={handlePaymentConfirmation}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  I've Paid
                </Button>
              </>
            )}
            
            {(paymentStatus === 'completed' || paymentStatus === 'failed') && (
              <Button onClick={onClose} className="w-full">
                Close
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}