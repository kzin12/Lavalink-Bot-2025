const { SlashCommandBuilder } = require('discord.js');
const { stopPlayer } = require('../logic/music/stop.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stop')
        .setDescription('Para a música, limpa a fila e desconecta o bot.'),
    async execute(interaction) {
        const player = interaction.client.poru.players.get(interaction.guild.id);
        const result = stopPlayer(player);
        await interaction.reply({ content: result.message, ephemeral: true });
    },
};