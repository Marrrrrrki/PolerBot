
const express = require('express');
const { verifyKey } = require('discord-interactions');

const app = express();
app.use(express.raw({ type: 'application/json' }));

const actionResponses = {
    pancake: (userId) => ({
        content: `🥞 **Pancake!** <@${userId}> has received a pancake!`,
        embeds: [{
            image: {
                url: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=1200&q=85'
            }
        }]
    }),

    hug: (userId) => ({
        content: `🫂 **Hug!** <@${userId}> has received a hug!`
    }),

    highfive: (userId) => ({
        content: `🖐️ **HIGH FIVE!** <@${userId}> got a high five!`
    }),

    bonk: (userId) => ({
        content: `🔨 **BONK!** <@${userId}> has been bonked!`
    })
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

 
if (interaction.type === 2 && interaction.data.name === 'action') {
    const options = interaction.data.options || [];

    const selectedAction = options.find(
        option => option.name === 'action'
    )?.value;

    const userId = options.find(
        option => option.name === 'user'
    )?.value;

    const actionResponses = {
        pancake: (id) => ({
            content: `🥞 **Pancake!** <@${id}> has received a pancake!`,
            embeds: [{
                image: {
                    url: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=1200&q=85'
                }
            }]
        }),

        hug: (id) => ({
            content: `🫂 **Hug!** <@${id}> has received a hug!`
        }),

        highfive: (id) => ({
            content: `🖐️ **HIGH FIVE!** <@${id}> got a high five!`
        }),

        bonk: (id) => ({
            content: `🔨 **BONK!** <@${id}> has been bonked!`
        })
    };

    console.log('Selected action:', selectedAction);
    console.log('Selected user:', userId);

    const response = actionResponses[selectedAction];

    if (!response || !userId) {
        return res.json({
            type: 4,
            data: {
                content: `Unknown action: ${selectedAction || 'none'}`
            }
        });
    }

    return res.json({
        type: 4,
        data: {
            ...response(userId),
            allowed_mentions: { users: [userId] }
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
