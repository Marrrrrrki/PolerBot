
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

            // Discord endpoint verification
            if (interaction.type === 1) {
                return res.json({ type: 1 });
            }

            // Handle slash commands
            if (interaction.type === 2) {
                const command = interaction.data.name;
                const subcommand = interaction.data.options?.[0]?.name;

                if (command === 'action' && subcommand === 'pancake') {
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
            }

            return res.json({
                type: 4,
                data: {
                    content: 'Unknown command!'
                }
            });

        } catch (error) {
            console.error('Interaction error:', error);
            return res.status(500).send('Internal server error');
        }
    }
);

app.listen(PORT, () => {
    console.log(`PolerBot listening on port ${PORT}`);
});
