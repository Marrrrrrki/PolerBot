
module.exports = {
    name: 'highfive',
    description: 'Give someone a high five!',

    options: [
        {
            type: 6,
            name: 'user',
            description: 'Who should receive the high five?',
            required: true
        }
    ],

    async execute(interaction) {
        const userId = interaction.data.options[0].options
            .find(option => option.name === 'user').value;

        return {
            content: `🖐️ **HIGH FIVE!** <@${userId}> got a high five!`,
            allowed_mentions: { users: [userId] }
        };
    }
};
