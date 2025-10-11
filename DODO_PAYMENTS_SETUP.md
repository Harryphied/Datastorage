# Dodo Payments Integration Setup

This guide will help you set up Dodo Payments for premium upgrades in your NotesApp.

## Features

- **Upgrade to Premium** button in the header
- Secure checkout flow via Dodo Payments
- Automatic redirect after payment (success or failure)
- Pre-filled customer information from Firebase auth

## Setup Steps

### 1. Get Dodo Payments Credentials

1. Go to [Dodo Payments Dashboard](https://test.dodopayments.com/)
2. Sign up or log in to your account
3. Navigate to **API Keys** section
4. Copy your **API Key**
5. Go to **Products** section
6. Create a premium product (if not already created)
7. Copy the **Product ID**

### 2. Add Environment Variables

Add these to your `.env` file:

```bash
# Dodo Payments Configuration
DODO_PAYMENTS_API_KEY=your_api_key_from_dashboard
DODO_PRODUCT_ID=prod_xxxxx  # Your product ID
APP_URL=https://notesapp-1tkn.onrender.com  # Your app URL for redirects
```

### 3. Add to Render (Production)

1. Go to your Render Dashboard: https://dashboard.render.com/
2. Select your NotesApp service
3. Click **Environment** in left sidebar
4. Add these environment variables:
   - `DODO_PAYMENTS_API_KEY` = Your API key
   - `DODO_PRODUCT_ID` = Your product ID
   - `APP_URL` = https://notesapp-1tkn.onrender.com
5. Click **Save Changes** (will trigger redeploy)

### 4. Test Locally

```bash
# Make sure .env file has your credentials
npm start

# Visit http://localhost:3000
# Sign in
# Click "⭐ Upgrade to Premium" button
# Should redirect to Dodo Payments checkout
```

## How It Works

### User Flow

1. User clicks **"⭐ Upgrade to Premium"** button
2. Frontend calls `/api/create-checkout` with auth token
3. Backend creates checkout session with Dodo Payments API
4. User is redirected to Dodo Payments checkout page
5. User completes payment
6. User is redirected back to: `https://notesapp-1tkn.onrender.com`

### API Endpoint

**POST `/api/create-checkout`**

- **Authentication**: Required (Firebase JWT token)
- **Request**: No body needed
- **Response**:
  ```json
  {
    "checkout_url": "https://checkout.dodopayments.com/...",
    "session_id": "sess_xxxxx"
  }
  ```

### Payment Metadata

Each checkout session includes:

```json
{
  "user_id": "firebase_user_id",
  "user_email": "user@example.com",
  "timestamp": "2025-10-11T12:00:00.000Z"
}
```

This helps you track which user made the purchase.

## Handling Payment Results

### Success

After successful payment, Dodo Payments redirects to:
```
https://notesapp-1tkn.onrender.com
```

### Failure

If payment fails or user cancels, redirects to the same URL:
```
https://notesapp-1tkn.onrender.com
```

### Checking Payment Status

To verify payment status, you can:

1. **Use Dodo Payments Webhooks** (recommended for production)
   - Set up webhook endpoint in Dodo Payments dashboard
   - Listen for `payment.succeeded` events
   - Update user's premium status in database

2. **Manual verification** (for testing)
   - Check Dodo Payments dashboard
   - Look for the session ID in payment history

## Security Features

✅ **API Key on Server**: API key never exposed to frontend  
✅ **User Authentication**: Only authenticated users can create checkout sessions  
✅ **Token Verification**: Firebase JWT verified on every request  
✅ **Metadata Tracking**: User ID and email attached to each payment  

## Test Mode

The integration uses Dodo Payments **test environment**:
- Base URL: `https://test.dodopayments.com/checkouts`
- No real charges are made in test mode
- Use test credit cards provided by Dodo Payments

## Production Mode

To switch to production:

1. Update the API endpoint in `server.js`:
   ```javascript
   // Change from:
   const response = await fetch('https://test.dodopayments.com/checkouts', {
   
   // To:
   const response = await fetch('https://api.dodopayments.com/checkouts', {
   ```

2. Use your **production API key** in environment variables

3. Create product in **production** dashboard

4. Test with real payment methods

## Troubleshooting

### Error: "Failed to create checkout session"

**Possible causes:**
- Invalid API key → Check DODO_PAYMENTS_API_KEY
- Invalid product ID → Check DODO_PRODUCT_ID
- API key not set in Render → Add environment variable

### Button doesn't work

**Possible causes:**
- Not signed in → Sign in with Google first
- JavaScript error → Check browser console (F12)
- Server not running → Check server logs

### Redirect not working

**Possible causes:**
- APP_URL not set → Add environment variable
- Wrong URL in env var → Should be: https://notesapp-1tkn.onrender.com

## Next Steps

Once payments are working:

1. **Add webhook endpoint** to receive payment confirmations
2. **Create premium features** that only paid users can access
3. **Store premium status** in database (new column in users/notes table)
4. **Show premium badge** for paid users
5. **Limit features** for free users (e.g., max 10 notes, file uploads only for premium)

## Example Premium Features

```javascript
// Check if user is premium
const isPremium = await checkPremiumStatus(user.uid);

if (!isPremium) {
  // Limit to 10 notes
  if (notes.length >= 10) {
    alert('Upgrade to Premium for unlimited notes!');
    return;
  }
  
  // Disable file uploads
  uploadButton.disabled = true;
  uploadButton.title = 'Premium feature';
}
```

## Resources

- [Dodo Payments Documentation](https://docs.dodopayments.com/)
- [Dodo Payments API Reference](https://docs.dodopayments.com/api)
- [Test Credit Cards](https://docs.dodopayments.com/testing)

## Support

If you encounter issues:

1. Check server logs for detailed error messages
2. Verify all environment variables are set correctly
3. Test with Dodo Payments test mode first
4. Check Dodo Payments dashboard for API status

