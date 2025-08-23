require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const db = require('./db');
const sendEmail = require('./email');

const router = express.Router();
const endpointSecret = 'whsec_cb6016c5e152220d522b149752c22e64f48395f21f1d69926f8d9c4c02b2df29';

router.post(
  '/',
  bodyParser.raw({ type: 'application/json' }),
  (req, res) => {
    const sig = req.headers['stripe-signature'];

    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err) {
      console.error(`❌ Webhook klaida: ${err.message}`);
      return res.status(400).send(`Webhook klaida: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      console.log('✅ Mokėjimas sėkmingas:', session);

      const userId = session.client_reference_id;
      const userEmail = session.metadata.userEmail;
      const deliveryMethod = session.metadata.deliveryMethod || '';
      const comment = session.metadata.comment || '';
      const address = session.metadata.address || '';
      const postOffice = session.metadata.postOffice || '';

      if (!userId || !userEmail) {
        console.error('❌ Trūksta userId arba userEmail iš Stripe session!');
        return res.status(400).send('Trūksta userId arba userEmail');
      }

      // Gauti user cart
      const cartItems = db.prepare(`
        SELECT c.*, p.title, p.images, p.price 
        FROM cart_items c
        JOIN products p ON c.productId = p.id
        WHERE c.userId = ?
      `).all(userId);

      if (!cartItems.length) {
        console.error('❌ Cart tuščias — nieko neįrašysime į užsakymus');
        return res.status(400).send('Cart tuščias');
      }

      const orderItems = cartItems.map(item => {
        const imageList = item.images ? JSON.parse(item.images) : [];
        const firstImage = imageList.length > 0 ? imageList[0] : '';

        return {
          productId: item.productId,
          title: item.title,
          price: item.price,
          quantity: item.quantity || 1,
          color: item.color || '',
          image: firstImage
        };
      });

      const productTotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const deliveryCost =
        deliveryMethod === 'courier' ? 4.99 :
        deliveryMethod === 'post' ? 2.99 :
        0;
      const grandTotal = productTotal + deliveryCost;
      const createdAt = new Date().toISOString();

      // Įrašyti į DB
      db.prepare(`
        INSERT INTO orders 
        (userEmail, items, total, deliveryMethod, comment, createdAt, address, postOffice)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        userEmail,
        JSON.stringify(orderItems),
        grandTotal,
        deliveryMethod,
        comment,
        createdAt,
        address,
        postOffice
      );

      console.log('✅ Užsakymas įrašytas į DB (TOTAL:', grandTotal.toFixed(2), '€)');

      // Išvalyti cart
      db.prepare('DELETE FROM cart_items WHERE userId = ?').run(userId);
      console.log('✅ Cart išvalytas');

      // Paruošti laiško turinį
      const itemList = orderItems.map(item =>
        `• ${item.title} (${item.color}) x${item.quantity} – ${(item.price * item.quantity).toFixed(2)} €`
      ).join('<br>');

      const deliveryText = {
        courier: 'Kurjeris',
        post: 'Paštomatas',
        pickup: 'Atsiėmimas vietoje'
      }[deliveryMethod] || deliveryMethod;

      const deliveryDetails =
        deliveryMethod === 'courier' && address ? `<p>📍 Adresas: ${address}</p>` :
        deliveryMethod === 'post' && postOffice ? `<p>📍 Paštomatas: ${postOffice}</p>` :
        deliveryMethod === 'pickup' ? `<p>📍 Atsiėmimo vieta: Gedimino pr. 55, Vilnius</p>` : '';

      const emailHtml = `
        <h3>Naujas užsakymas:</h3>
        <p>🧾 Vartotojas: ${userEmail}</p>
        <p>📦 Prekės:</p>
        <p>${itemList}</p>
        <p>🚚 Pristatymas: ${deliveryText} (${deliveryCost.toFixed(2)} €)</p>
        ${deliveryDetails}
        <p>🗒️ Komentaras: ${comment || 'nėra'}</p>
        <p>💶 Iš viso: ${grandTotal.toFixed(2)} €</p>
        <p>🕒 Data: ${createdAt}</p>
      `;

      // Siųsti klientui
      sendEmail({
        to: userEmail,
        subject: 'Jūsų užsakymo patvirtinimas – Beatails',
        html: `
          <h2>Ačiū, kad pirkote iš Beatails!</h2>
          <p>Jūsų užsakymas buvo sėkmingai gautas ir apmokėtas.</p>
          ${emailHtml}
        `
      });

      // Siųsti įmonei
      sendEmail({
        to: process.env.MAIL_USER,
        subject: '📥 Naujas užsakymas – Beatails',
        html: emailHtml
      });
    }

    res.json({ received: true });
  }
);

module.exports = router;
