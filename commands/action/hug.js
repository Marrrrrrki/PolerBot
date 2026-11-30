
module.exports = {
    name: 'hug',
    description: 'Give someone a hug!',

    options: [
        {
            type: 6,
            name: 'user',
            description: 'Who should receive the hug?',
            required: true
        }
    ],

    async execute(interaction) {
        const userId = interaction.data.options[0].options
            .find(option => option.name === 'user').value;

        return {
            content: `🫂 **Hug!** <@${userId}> has received a hug!`,
            allowed_mentions: { users: [userId] }
        };
    }
};
