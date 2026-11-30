
require('dotenv').config();

const express = require('express');
const { verifyKey } = require('discord-interactions');

const app = express();

const PUBLIC_KEY = process.env.PUBLIC_KEY;
const PORT = process.env.PORT || 3000;

if (!PUBLIC_KEY) {
    throw new Error('Missing PUBLIC_KEY environment variable!');
}

app.get('/', (req, res) => {
    res.send('🥞 PolerBot is online!');
});

app.get('/health', (req, res) => {
    res.status(200).send('PolerBot is healthy!');
});

app.post(
    '/interactions',
    express.raw({ type: 'application/json' }),
    async (req, res) => {
        try {
            const signature = req.get('X-Signature-Ed25519');
            const timestamp = req.get('X-Signature-Timestamp');

            if (!signature || !timestamp || !Buffer.isBuffer(req.body)) {
                return res.status(401).send('Invalid request');
            }

            // Verify Discord's signature
            const isValid = await verifyKey(
                req.body,
                signature,
                timestamp,
                PUBLIC_KEY
            );

            if (!isValid) {
                return res.status(401).send('Invalid signature');
            }

            const interaction = JSON.parse(req.body.toString());

            
            if (interaction.type === 2) {
    const command = interaction.data.name;
    const subcommand = interaction.data.options?.[0]?.name;

    if (command === 'action' && subcommand === 'pancake') {
        const userId = interaction.data.options[0].options
            .find(option => option.name === 'user')?.value;

        if (!userId) {
            return res.json({
                type: 4,
                data: {
                    content: 'You need to select someone!'
                }
            });
        }

        return res.json({
            type: 4,
            data: {
                content: `🥞 **Pancake!** <@${userId}> has received a pancake!`,
                embeds: [{
                    image: {
                        url: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=1200&q=85'
                    }
                }],
                allowed_mentions: {
                    users: [userId]
                }
            }
        });
    }
}

app.listen(PORT, () => {
    console.log(`PolerBot listening on port ${PORT}`);
})} catch (error) {
    console.error('Error handling interaction:', error);
    res.status(500).send('Internal Server Error');
}})
