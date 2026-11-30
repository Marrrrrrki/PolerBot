
module.exports = {
    name: 'bonk',
    description: 'Bonk someone!',

    options: [
        {
            type: 6,
            name: 'user',
            description: 'Who should be bonked?',
            required: true
        }
    ],

    async execute(interaction) {
        const userId = interaction.data.options[0].options
            .find(option => option.name === 'user').value;

        return {
            content: `🔨 **BONK!** <@${userId}> has been bonked!`,
            allowed_mentions: { users: [userId] }
        };
    }
};
