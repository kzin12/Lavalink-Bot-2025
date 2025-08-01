const { createPlayerMessage } = require('../utils/playerMessage.js');
const { createQueueEmbed } = require('../commands/queue.js');
const { skipTrack } = require('../logic/music/skip.js');
const e = require('../utils/emojis.js');

async function buttonHandler(interaction) {
    await interaction.deferUpdate();

    const player = interaction.client.poru.players.get(interaction.guild.id);
    const customId = interaction.customId;

    if (!player && !customId.startsWith('queue_')) {
        return interaction.message.edit({ content: "A sessão de música terminou.", embeds: [], components: [] }).catch(() => {});
    }

    let needsPlayerMessageUpdate = true;
    switch (true) {
        case customId === 'music_pause_resume':
            if (!player) return; player.pause(!player.isPaused);
            break;

        case customId === 'music_skip':
            if (!player) return;
            skipTrack(player);
            needsPlayerMessageUpdate = false;
            break;

        case customId === 'music_stop':
            if (!player) return;
            player.set('manuallyStopped', true);
            player.destroy();
            needsPlayerMessageUpdate = false;
            break;

        case customId === 'music_previous':
            if (!player || !player.previousTracks || player.previousTracks.length === 0) {
                interaction.followUp({ content: `${e.Erro} Não há músicas anteriores no histórico.`, ephemeral: true });
                needsPlayerMessageUpdate = false;
                return;
            }
            const previousTrack = player.previousTracks.pop();
            if (player.currentTrack) player.queue.unshift(player.currentTrack);
            player.queue.unshift(previousTrack);
            player.play();
            needsPlayerMessageUpdate = false;
            break;

        case customId === 'music_loop':
            if (!player) return;
            const loopModes = ['NONE', 'TRACK', 'QUEUE'];
            
            const currentLoop = player.loop.toUpperCase();
            const currentIndex = loopModes.indexOf(currentLoop);
            
            const nextLoopMode = loopModes[(currentIndex + 1) % loopModes.length];

            player.setLoop(nextLoopMode);
            break;

        case customId === 'music_shuffle':
            if (!player || player.queue.length < 2) {
                return interaction.followUp({ content: `${e.Erro} É preciso ter pelo menos 2 músicas na fila para embaralhar.`, ephemeral: true });
            }
            player.queue.shuffle();
            interaction.followUp({ content: `${e.Sim} A fila foi embaralhada!`, ephemeral: true });
            break;
            
        case customId === 'music_rewind_10s':
        case customId === 'music_forward_10s':
            if (!player || player.currentTrack.info.isStream) return;
            const newPosition = customId === 'music_rewind_10s' ? Math.max(0, player.position - 10000) : Math.min(player.currentTrack.info.length, player.position + 10000);
            player.seekTo(newPosition);
            break;

        case customId === 'music_autoplay_toggle':
            if (!player) return;
            const newAutoplay = !player.get('autoplay');
            player.set('autoplay', newAutoplay);
            interaction.followUp({ content: `Autoplay ${newAutoplay ? 'ativado' : 'desativado'}!`, ephemeral: true });
            break;

        case customId === 'music_queue':
            if (!player || !player.currentTrack) return interaction.followUp({ content: 'A fila está vazia!', ephemeral: true });
            const queuePayload = createQueueEmbed(player);
            await interaction.followUp({ ...queuePayload, ephemeral: true });
            needsPlayerMessageUpdate = false;
            break;

        case customId.startsWith('queue_'):
            const existingPlayer = interaction.client.poru.players.get(interaction.guild.id);
            if (!existingPlayer) return interaction.message.edit({ content: "A sessão de música terminou.", embeds: [], components: [] });
            
            const page = parseInt(customId.split('_').pop());
            const newPage = customId.startsWith('queue_prev_') ? page - 1 : page + 1;
            const newQueuePayload = createQueueEmbed(existingPlayer, newPage);
            await interaction.message.edit(newQueuePayload);
            needsPlayerMessageUpdate = false;
            break;

        default:
            needsPlayerMessageUpdate = false;
            break;
    }
    
    if (needsPlayerMessageUpdate && player) {
        const playerMessagePayload = await createPlayerMessage(player, interaction.client);
        if (playerMessagePayload) {
            await interaction.message.edit(playerMessagePayload).catch(() => {});
        }
    }
}

module.exports = buttonHandler;