
const express = require('express');
const { verifyKey } = require('discord-interactions');

const app = express();

app.use(express.raw({ type: 'application/json' }));

const actionResponses = {
    pancake: id => `You gave <@${id}> a pancake!`,
    hug: id => `You gave <@${id}> a hug!`,
    highfive: id => `You gave <@${id}> a high five!`,
    bonk: id => `You bonked <@${id}>!`,
    wave: id => `You waved at <@${id}>!`,
    handshake: id => `You shook hands with <@${id}>!`,
    dance: id => `You danced with <@${id}>!`,
    salute: id => `You saluted <@${id}>!`,
    cheer: id => `You cheered for <@${id}>!`,
    compliment: id => `You gave <@${id}> a compliment!`,
    cookie: id => `You gave <@${id}> a cookie!`,
    gift: id => `You gave <@${id}> a gift!`,
    pat: id => `You gave <@${id}> a pat!`,
    poke: id => `You poked <@${id}>!`,
    celebrate: id => `You celebrated with <@${id}>!`,
    clap: id => `You applauded <@${id}>!`,
    bow: id => `You bowed to <@${id}>!`,
    laugh: id => `You shared a laugh with <@${id}>!`,
    flower: id => `You gave <@${id}> a flower!`,
    trophy: id => `You awarded <@${id}> a trophy!`,
    medal: id => `You awarded <@${id}> a medal!`,
    shrug: id => `You shrugged at <@${id}>!`,
    thumbsup: id => `You gave <@${id}> a thumbs up!`,
    welcome: id => `You welcomed <@${id}>!`,
    fistbump: id => `You gave <@${id}> a fist bump!`
};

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

        const valid = await verifyKey(
            req.body,
            signature,
            timestamp,
            process.env.PUBLIC_KEY
        );

        if (!valid) {
            return res.status(401).send('Invalid signature');
        }

        const interaction = JSON.parse(req.body.toString());

        if (interaction.type === 1) {
            return res.json({ type: 1 });
        }

        if (
            interaction.type === 2 &&
            interaction.data.name === 'action'
        ) {
            const options = interaction.data.options || [];

            const selectedAction = options.find(
                option => option.name === 'action'
            )?.value;

            const userId = options.find(
                option => option.name === 'user'
            )?.value;

            const response = actionResponses[selectedAction];

            if (!response || !userId) {
                return res.json({
                    type: 4,
                    data: { content: 'Invalid action or user!' }
                });
            }

            return res.json({
                type: 4,
                data: {
                    content: response(userId),
                    allowed_mentions: {
                        users: [userId]
                    }
                }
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

