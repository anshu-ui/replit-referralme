# Razorpay Marketplace Payment Setup

## Complete Guide for Direct-to-Mentor Payments

Your ReferralMe mentorship platform now supports **marketplace payments** where students pay directly to mentors' accounts through Razorpay. This means you don't need to provide your personal phone number for a central account.

## How It Works

### 🎯 **Direct Payment Flow:**
1. **Student books mentorship** → Selects mentor and session
2. **Payment goes directly to mentor** → Money flows to mentor's Razorpay account
3. **Platform takes 5% fee** → Automatic fee deduction
4. **Mentor gets 95%** → Remaining amount instantly available

### 🏦 **Two Account Types Needed:**

#### **For Platform Owner (You):**
- **Master Razorpay Account** - To enable marketplace functionality
- **API Keys** - To process payments through the platform

#### **For Each Mentor:**
- **Individual Razorpay Account** - To receive payments directly
- **Account ID** - To connect their account to the platform

---

## Setup Instructions

### **Step 1: Platform Owner Setup**
1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Sign up with your business details (not personal phone number)
3. Complete business verification
4. Get your **API Keys** from Settings → API Keys
5. Configure in ReferralMe at `/payment-setup`

### **Step 2: Mentor Setup** 
1. Each mentor creates their own Razorpay account
2. Completes their business verification
3. Gets their **Account ID** from Settings → Account Details
4. Connects their account in ReferralMe Referrer Dashboard

### **Step 3: Test the Flow**
1. Mentor sets up their payment account
2. Student books a session and pays
3. Payment splits automatically:
   - **95% to mentor's account**
   - **5% to platform account**

### Step 4: Test Payment Flow
1. Go to the Seeker Dashboard
2. Find a mentor and click "Book Session"
3. Select service, date, and time
4. Proceed to payment
5. Use Razorpay's test card numbers:
   - **Success**: 4111 1111 1111 1111
   - **CVV**: Any 3 digits
   - **Expiry**: Any future date

### Payment Methods Supported
- ✅ **UPI** (Google Pay, PhonePe, Paytm UPI)
- ✅ **Credit/Debit Cards** (Visa, MasterCard, Rupay)
- ✅ **Net Banking** (All major banks)
- ✅ **Wallets** (Paytm, Airtel Money, Freecharge)

### Video Call Integration
After successful payment:
- A video call room is automatically created
- Both mentor and mentee receive the meeting link
- Sessions are recorded in Firestore with payment status
- Real-time session management

### Security Features
- All payments are processed securely by Razorpay
- Payment verification on backend
- Encrypted API key storage
- Transaction logging

### Test vs Live Mode
- **Test Mode**: Use for development and testing (no real money)
- **Live Mode**: For actual transactions (real money)

### Support
- Razorpay: [support.razorpay.com](https://support.razorpay.com)
- Test Cards: [razorpay.com/docs/payments/payments/test-card-upi-details](https://razorpay.com/docs/payments/payments/test-card-upi-details)

---

**Important**: Never share your API secrets publicly. The app stores them securely for your session only.