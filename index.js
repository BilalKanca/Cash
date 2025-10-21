const express = require('express');
const app = express();
const port = 3000;

// In-memory database
const users = [];
let userIdCounter = 1;

app.use(express.json()); // Middleware to parse JSON bodies

app.get('/', (req, res) => {
  res.send('Hello World!');
});

// Register a new user
app.post('/register', (req, res) => {
  const { name, sponsorId } = req.body;

  if (!name) {
    return res.status(400).send('Name is required');
  }

  if (sponsorId && !users.find(u => u.id === sponsorId)) {
    return res.status(400).send('Invalid sponsorId');
  }

  const newUser = {
    id: userIdCounter++,
    name,
    sponsorId: sponsorId || null,
    earnings: 0,
    commissionEarned: 0 // To track earnings from referrals
  };

  users.push(newUser);
  res.status(201).send(newUser);
});

// Simulate watching an ad and distribute earnings
app.post('/watchAd', (req, res) => {
    const { userId } = req.body;
    const adRevenue = 10; // Let's assume each ad view generates 10 units of currency

    const user = users.find(u => u.id === userId);
    if (!user) {
        return res.status(404).send('User not found');
    }

    // 1. User earns from watching the ad
    user.earnings += adRevenue;

    // 2. Commission distribution to upline
    let currentSponsorId = user.sponsorId;
    let level = 1;
    const commissionRates = { 1: 0.10, 2: 0.05 }; // Level 1: 10%, Level 2: 5%

    while (currentSponsorId && level <= 2) {
        const sponsor = users.find(u => u.id === currentSponsorId);
        if (sponsor) {
            const commission = adRevenue * commissionRates[level];
            sponsor.commissionEarned += commission;

            // Move to the next level sponsor
            currentSponsorId = sponsor.sponsorId;
            level++;
        } else {
            // No more sponsors in the chain
            break;
        }
    }

    res.send({ message: 'Ad watched successfully. Earnings distributed.', user });
});

// Get total earnings for a user
app.get('/earnings/:userId', (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    const user = users.find(u => u.id === userId);

    if (!user) {
        return res.status(404).send('User not found');
    }

    const totalEarnings = user.earnings + user.commissionEarned;
    res.send({
        userId: user.id,
        name: user.name,
        directEarnings: user.earnings,
        commissionEarnings: user.commissionEarned,
        totalEarnings
    });
});


app.listen(port, () => {
  console.log(`Sunucu http://localhost:${port} adresinde çalışıyor`);
});
