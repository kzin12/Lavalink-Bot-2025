const { SlashCommandBuilder } = require('discord.js');
const { createPlayerMessage } = require('../utils/playerMessage.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('nowplaying')
        .setDescription('Mostra informações sobre a música que está tocando.'),
    async execute(interaction) {
        const player = interaction.client.poru.players.get(interaction.guild.id);

        if (!player || !player.currentTrack) {
            return interaction.reply({ content: 'Não estou tocando nada!', ephemeral: true });
        }
        
        const playerMessagePayload = await createPlayerMessage(player, interaction.client);
        playerMessagePayload.components = [];

        await interaction.reply(playerMessagePayload);
    },
};