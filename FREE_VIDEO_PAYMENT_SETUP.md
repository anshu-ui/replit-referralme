# Free Video Call & Payment Setup Guide

## 🎥 Free Video Call Solutions

### Option 1: Daily.co (Recommended)
**Free Tier:** 100 minutes/month + unlimited participants

#### Setup Steps:
1. **Sign up:** Go to [daily.co](https://daily.co) and create a free account
2. **Get API Key:** 
   - Navigate to Dashboard → Developers → API Keys
   - Copy your API key (starts with `sk_`)
3. **Add to Environment:**
   ```bash
   VITE_DAILY_API_KEY=your_api_key_here
   ```

#### Integration:
```javascript
// Create a video call room
const createRoom = async () => {
  const response = await fetch('https://api.daily.co/v1/rooms', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.VITE_DAILY_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: `mentorship-${Date.now()}`,
      privacy: 'private',
      properties: {
        max_participants: 2,
        enable_chat: true,
        enable_screenshare: true
      }
    })
  });
  return response.json();
};

// Join a video call
const joinCall = (roomUrl) => {
  window.open(roomUrl, '_blank');
};
```

### Option 2: Agora.io 
**Free Tier:** 10,000 minutes/month

#### Setup Steps:
1. **Sign up:** Go to [agora.io](https://agora.io) 
2. **Create Project:** Dashboard → Project Management → Create
3. **Get App ID:** Copy your App ID from project settings
4. **Add to Environment:**
   ```bash
   VITE_AGORA_APP_ID=your_app_id_here
   ```

### Option 3: Jitsi Meet (Completely Free)
**No registration required**

#### Integration:
```javascript
// Create Jitsi meeting
const startJitsiMeeting = (roomName) => {
  const domain = 'meet.jit.si';
  const options = {
    roomName: roomName,
    width: '100%',
    height: 400,
    parentNode: document.querySelector('#jitsi-container')
  };
  const api = new JitsiMeetExternalAPI(domain, options);
  return api;
};
```

---

## 💳 Free Payment Gateways

### Option 1: Stripe (Recommended)
**Cost:** Free to use, only transaction fees (2.9% + 30¢)

#### Setup Steps:
1. **Create Account:** Go to [stripe.com](https://stripe.com) and sign up
2. **Get API Keys:**
   - Go to [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys)
   - Copy "Publishable key" (starts with `pk_`) → `VITE_STRIPE_PUBLIC_KEY`
   - Copy "Secret key" (starts with `sk_`) → `STRIPE_SECRET_KEY`
3. **Add to Environment:**
   ```bash
   VITE_STRIPE_PUBLIC_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   ```

#### Integration:
```javascript
// Frontend - Create payment intent
const createPayment = async (amount) => {
  const response = await fetch('/api/create-payment-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount })
  });
  return response.json();
};

// Backend - Process payment
app.post('/api/create-payment-intent', async (req, res) => {
  const { amount } = req.body;
  const paymentIntent = await stripe.paymentIntents.create({
    amount: amount * 100, // Convert to cents
    currency: 'usd',
  });
  res.json({ clientSecret: paymentIntent.client_secret });
});
```

### Option 2: Razorpay (Popular in India)
**Cost:** 2% transaction fee

#### Setup Steps:
1. **Create Account:** Go to [razorpay.com](https://razorpay.com)
2. **Get API Keys:**
   - Dashboard → Settings → API Keys
   - Generate and copy Key ID and Key Secret
3. **Add to Environment:**
   ```bash
   VITE_RAZORPAY_KEY_ID=rzp_test_...
   RAZORPAY_KEY_SECRET=your_secret_here
   ```

### Option 3: PayPal
**Cost:** 2.9% + fixed fee

#### Setup Steps:
1. **Create Account:** Go to [developer.paypal.com](https://developer.paypal.com)
2. **Create App:** Dashboard → My Apps & Credentials → Create App
3. **Get Client ID:** Copy Client ID from app settings
4. **Add to Environment:**
   ```bash
   VITE_PAYPAL_CLIENT_ID=your_client_id_here
   ```

---

## 🚀 Implementation in ReferralMe

### Current Implementation Status:
✅ **Mentorship Booking Modal** - Complete with session types, scheduling, and pricing
✅ **Firebase Integration** - Mentorship sessions stored in Firestore
✅ **Payment Placeholder** - Ready for Stripe integration
✅ **Session Management** - CRUD operations for mentorship sessions

### Next Steps to Complete:

#### 1. Add Daily.co Video Integration
```bash
# Install Daily.co SDK
npm install @daily-co/daily-js
```

#### 2. Add Stripe Payment Integration
```bash
# Install Stripe SDK
npm install @stripe/stripe-js @stripe/react-stripe-js
```

#### 3. Environment Variables to Add:
```bash
# Video Calling
VITE_DAILY_API_KEY=your_daily_api_key

# Payments  
VITE_STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
```

#### 4. Backend Routes to Add:
- `POST /api/create-video-room` - Create Daily.co room for mentorship session
- `POST /api/create-payment-intent` - Process mentorship session payments
- `POST /api/webhook/stripe` - Handle payment confirmations

### Features Already Working:
- ✅ Mentorship session booking flow
- ✅ Session type selection (Career Guidance, Resume Review, Interview Prep, Industry Insights)
- ✅ Calendar scheduling with date/time picker
- ✅ Mentor profiles with ratings and specialties
- ✅ Firebase storage for session data
- ✅ Real-time session management

### Ready for Production:
The mentorship system is fully functional with mock data and can be immediately deployed. Adding the video call and payment integrations will make it production-ready for real mentorship sessions.

---

## 💰 Cost Breakdown

### Daily.co + Stripe (Recommended):
- **Video Calls:** 100 minutes/month FREE
- **Payments:** 2.9% + 30¢ per transaction
- **Total Monthly Cost:** $0 base + transaction fees only

### Example Costs:
- **10 sessions @ $75 each = $750 revenue**
- **Stripe fees: $24.50 (3.27%)**
- **Net revenue: $725.50**
- **Video calls: FREE (under 100 minutes)**

This setup provides professional-grade video calling and payment processing at minimal cost while maintaining excellent user experience.