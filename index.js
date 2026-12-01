// index.js
const express = require('express');
const { verifyKey } = require('discord-interactions');
const { actions } = require('./build');

const app = express();

app.use(express.raw({ type: 'application/json' }));

app.get('/', (req, res) => {
    res.send('PolerBot is online!');
});

app.post('/interactions', async (req, res) => {
    try {
        const signature = req.get('X-Signature-Ed25519');
        const timestamp = req.get('X-Signature-Timestamp');

        if (!signature || !timestamp) {
            return res.status(401).send('Invalid request');
        }

        const isValid = await verifyKey(
            req.body,
            signature,
            timestamp,
            process.env.PUBLIC_KEY
        );

        if (!isValid) {
            return res.status(401).send('Invalid signature');
        }

        const interaction = JSON.parse(req.body.toString());

        // Discord endpoint verification
        if (interaction.type === 1) {
            return res.json({ type: 1 });
        }

        // Action commands
        if (interaction.type === 2 && interaction.data.name === 'action') {
            const subcommand = interaction.data.options?.[0]?.name;

            const action = actions.find(
                item => item.name === subcommand
            );

            if (!action) {
                return res.json({
                    type: 4,
                    data: { content: 'Unknown action!' }
                });
            }

            const result = await action.execute(interaction);

            return res.json({
                type: 4,
                data: result
            });
        }

        return res.json({
            type: 4,
            data: { content: 'Unknown command!' }
        });

    } catch (error) {
        console.error('Interaction error:', error);
        return res.status(500).send('Internal server error');
    }
});

app.listen(process.env.PORT || 3000, () => {
    console.log('PolerBot is online!');
});
