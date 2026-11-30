
require('dotenv').config();

const express = require('express');
const { verifyKey } = require('discord-interactions');

const app = express();

app.use(express.raw({ type: 'application/json' }));
app.get('/health', (req, res) => {
    res.status(200).send('PolerBot is healthy!');
});
app.get('/interactions', (req, res) => {
    res.status(200).send('PolerBot interaction endpoint is online! 🥞');
});

app.get('/', (req, res) => {
    res.send('🥞 Pancake Bot is online!');
});

app.post('/interactions', (req, res) => {
    const signature = req.get('X-Signature-Ed25519');
    const timestamp = req.get('X-Signature-Timestamp');

    if (!signature || !timestamp ||
        !verifyKey(req.body, signature, timestamp, process.env.PUBLIC_KEY)) {
        return res.status(401).send('Invalid request');
    }

    const interaction = JSON.parse(req.body.toString());

    // Discord verification
    if (interaction.type === 1) {
        return res.json({ type: 1 });
    }

    if (
        interaction.type === 2 &&
        interaction.data.name === 'action' &&
        interaction.data.options?.[0]?.name === 'pancake'
    ) {
        return res.json({
            type: 4,
            data: {
                content: '🥞 **PANCAKE!**',
                embeds: [{
                    image: {
                        url: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=1200&q=85'
                    }
                }]
            }
        });
    }

    return res.json({
        type: 4,
        data: { content: 'Unknown action!' }
    });
});

app.listen(process.env.PORT || 3000, () => {
    console.log('Pancake server started!');
});
