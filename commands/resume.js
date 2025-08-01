const { SlashCommandBuilder } = require('discord.js');
const { resumeTrack } = require('../logic/music/resume.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('resume')
        .setDescription('Retoma a música atual.'),
    async execute(interaction) {
        const player = interaction.client.poru.players.get(interaction.guild.id);
        const result = resumeTrack(player);
        await interaction.reply({ content: result.message, ephemeral: true });
    },
};