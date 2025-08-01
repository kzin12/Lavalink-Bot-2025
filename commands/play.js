const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('play')
        .setDescription('Toca uma música no canal de voz.')
        .addStringOption(option =>
            option.setName('query')
                .setDescription('O nome ou URL da música.')
                .setRequired(true)),

    async execute(interaction) {
        await interaction.deferReply();
        
        const { client, guild, member, channel } = interaction;
        const query = interaction.options.getString('query');

        if (!member.voice.channel) {
            return interaction.editReply({ content: '❌ Você precisa estar em um canal de voz!', ephemeral: true });
        }
        
        const resolve = await client.poru.resolve({
            query: query,
            requester: interaction.user,
            source: 'ytsearch',
        });

        const { loadType, tracks, playlistInfo } = resolve;

        if (loadType === 'LOAD_FAILED' || loadType === 'NO_MATCHES') {
            return interaction.editReply({ content: `❌ Não encontrei resultados para: "${query}".` });
        }

        const player = client.poru.createConnection({
            guildId: guild.id,
            voiceChannel: member.voice.channel.id,
            textChannel: channel.id,
            deaf: true,
        });
        
        if (!player.previousTracks) {
            player.previousTracks = [];
        }

        for (const track of tracks) {
            track.requester = interaction.user;
            player.queue.add(track);
        }

        const embed = new EmbedBuilder().setColor("Green");
        if (loadType === "PLAYLIST_LOADED") {
            embed.setTitle("✅ Playlist Adicionada").setDescription(`Adicionadas **${tracks.length}** músicas da playlist **${playlistInfo.name}** à fila.`);
        } else {
            embed.setTitle("✅ Música Adicionada").setDescription(`Adicionado à fila: **[${tracks[0].info.title}](${tracks[0].info.uri})**`);
        }
        await interaction.editReply({ embeds: [embed] });
        
        if (!player.isPlaying && !player.isPaused) {
            await player.connect(); 
            player.play();        
        }
    },
};