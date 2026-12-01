
require('dotenv').config();

const express = require('express');
const { verifyKey } = require('discord-interactions');
const { commands } = require('./build');

const app = express();

app.use(express.raw({ type: 'application/json' }));

const actions = {
    pancake: { category: 'nom', message: id => `You gave <@${id}> a pancake!` },
    hug: { category: 'hug', message: id => `You gave <@${id}> a hug!` },
    highfive: { category: 'highfive', message: id => `You gave <@${id}> a high five!` },
    bonk: { category: 'bonk', message: id => `You bonked <@${id}>!` },
    wave: { category: 'wave', message: id => `You waved at <@${id}>!` },
    handshake: { category: 'handshake', message: id => `You shook hands with <@${id}>!` },
    dance: { category: 'dance', message: id => `You danced with <@${id}>!` },
    salute: { category: 'salute', message: id => `You saluted <@${id}>!` },
    cheer: { category: 'happy', message: id => `You cheered for <@${id}>!` },
    compliment: { category: 'smile', message: id => `You complimented <@${id}>!` },
    cookie: { category: 'feed', message: id => `You gave <@${id}> a cookie!` },
    gift: { category: 'happy', message: id => `You gave <@${id}> a gift!` },
    pat: { category: 'pat', message: id => `You patted <@${id}>!` },
    poke: { category: 'poke', message: id => `You poked <@${id}>!` },
    celebrate: { category: 'dance', message: id => `You celebrated with <@${id}>!` },
    clap: { category: 'clap', message: id => `You applauded <@${id}>!` },
    bow: { category: 'salute', message: id => `You bowed to <@${id}>!` },
    laugh: { category: 'laugh', message: id => `You laughed with <@${id}>!` },
    flower: { category: 'happy', message: id => `You gave <@${id}> a flower!` },
    trophy: { category: 'happy', message: id => `You awarded <@${id}> a trophy!` },
    medal: { category: 'happy', message: id => `You awarded <@${id}> a medal!` },
    shrug: { category: 'shrug', message: id => `You shrugged at <@${id}>!` },
    thumbsup: { category: 'thumbsup', message: id => `You gave <@${id}> a thumbs up!` },
    welcome: { category: 'wave', message: id => `You welcomed <@${id}>!` },
    fistbump: { category: 'highfive', message: id => `You gave <@${id}> a fist bump!` }
};

async function sendFollowup(interaction, data) {
    const url =
        `https://discord.com/api/v10/webhooks/` +
        `${interaction.application_id}/${interaction.token}`;

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error(
            `Discord follow-up failed: ${await response.text()}`
        );
    }
}

async function sendFileFollowup(interaction, imageBuffer) {
    const url =
        `https://discord.com/api/v10/webhooks/` +
        `${interaction.application_id}/${interaction.token}`;

    const form = new FormData();

    form.append(
        'payload_json',
        JSON.stringify({
            content: 'Here is your family tree!',
            allowed_mentions: { parse: [] }
        })
    );

    form.append(
        'files[0]',
        new Blob([imageBuffer], { type: 'image/png' }),
        'family-tree.png'
    );

    const response = await fetch(url, {
        method: 'POST',
        body: form
    });

    if (!response.ok) {
        throw new Error(
            `Discord image upload failed: ${await response.text()}`
        );
    }
}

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

        // ACTION COMMAND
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

            const action = actions[selectedAction];

            if (!action || !userId) {
                return res.json({
                    type: 4,
                    data: { content: 'Invalid action or user!' }
                });
            }

            res.json({ type: 5 });

            try {
                const gifResponse = await fetch(
                    `https://nekos.best/api/v2/${action.category}`,
                    {
                        headers: {
                            'User-Agent':
                                'PolerBot (https://github.com/Marrrrrrki/PolerBot)'
                        },
                        signal: AbortSignal.timeout(10000)
                    }
                );

                if (!gifResponse.ok) {
                    throw new Error(
                        `GIF API returned ${gifResponse.status}`
                    );
                }

                const gifData = await gifResponse.json();
                const gifUrl = gifData.results?.[0]?.url;

                if (
                    !gifUrl ||
                    !gifUrl.startsWith('https://') ||
                    !gifUrl.toLowerCase().includes('.gif')
                ) {
                    throw new Error('GIF API returned an invalid GIF URL');
                }

                await sendFollowup(interaction, {
                    content: action.message(userId),
                    embeds: [{
                        image: { url: gifUrl }
                    }],
                    allowed_mentions: {
                        users: [userId]
                    }
                });

            } catch (error) {
                console.error('GIF error:', error);

                try {
                    await sendFollowup(interaction, {
                        content:
                            'I could not fetch a GIF right now. Please try again!',
                        allowed_mentions: { parse: [] }
                    });
                } catch (followupError) {
                    console.error('Could not send GIF error:', followupError);
                }
            }

            return;
        }

        // FAMILY COMMAND
        if (
            interaction.type === 2 &&
            interaction.data.name === 'family'
        ) {
            const familyCommand = commands.find(
                command => command.name === 'family'
            );

            if (!familyCommand) {
                return res.json({
                    type: 4,
                    data: { content: 'Family command could not be loaded.' }
                });
            }

            const subcommand = interaction.data.options?.[0]?.name;

            // Defer tree generation because creating the image can take time.
            if (subcommand === 'tree') {
                res.json({ type: 5 });

                try {
                    const result = await familyCommand.execute(interaction);

                    if (result.familyTreeImage) {
                        await sendFileFollowup(
                            interaction,
                            result.familyTreeImage
                        );
                    } else {
                        await sendFollowup(interaction, result);
                    }
                } catch (error) {
                    console.error('Family tree error:', error);

                    try {
                        await sendFollowup(interaction, {
                            content: 'There was a problem generating the family tree image.'
                        });
                    } catch (followupError) {
                        console.error('Could not send tree error:', followupError);
                    }
                }

                return;
            }

            const result = await familyCommand.execute(interaction);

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

        if (!res.headersSent) {
            return res.status(500).send('Internal server error');
        }
    }
});

app.listen(process.env.PORT || 3000, () => {
    console.log('PolerBot is online!');
});

