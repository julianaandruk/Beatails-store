require('dotenv').config();
const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const verifyToken = require('./verifyToken');

router.post('/checkout', verifyToken, async (req, res) => {
  const { items, deliveryMethod, comment, address, postOffice } = req.body;

  const lineItems = items.map(item => ({
    price_data: {
      currency: 'eur',
      product_data: {
        name: item.title,
        images: [`${process.env.FRONTEND_URL}/uploads/${item.image}`],
      },
      unit_amount: Math.round(item.price * 100),
    },
    quantity: item.quantity || 1,
  }));

  if (deliveryMethod === 'courier') {
    lineItems.push({
      price_data: {
        currency: 'eur',
        product_data: { name: 'Pristatymas (Kurjeris)' },
        unit_amount: Math.round(4.99 * 100),
      },
      quantity: 1,
    });
  } else if (deliveryMethod === 'post') {
    lineItems.push({
      price_data: {
        currency: 'eur',
        product_data: { name: 'Pristatymas (Paštomatas)' },
        unit_amount: Math.round(2.99 * 100),
      },
      quantity: 1,
    });
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/success`,
      cancel_url: `${process.env.FRONTEND_URL}/cancel`,
      client_reference_id: req.user.id,   // PRIDEDAM USER ID!
      metadata: {
        userEmail: req.user.email,
        deliveryMethod,
        comment,
        address,
        postOffice
      }
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('Stripe klaida:', err);
    res.status(500).json({ error: 'Stripe sesijos nepavyko sukurti' });
  }
});

module.exports = router;
