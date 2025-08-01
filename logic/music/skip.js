function skipTrack(player) {
    if (!player || !player.currentTrack) {
        return { success: false, message: 'Não há nada para pular.' };
    }

    if (player.queue.length > 0) {
        player.play(); 
        return { success: true, message: '⏭️ Música pulada!' };
    }

    if (player.loop === 'track') {
        player.seekTo(0); 
        return { success: true, message: '⏭️ Música reiniciada (loop)!' };
    }
    
    if (player.get('autoplay')) {
        player.set('autoplay', false);
        player.destroy();
        return { success: true, message: '⏭️ Fila terminada e Autoplay desativado!' };
    }

    player.destroy();
    return { success: true, message: '⏭️ Fila terminada!' };
}

module.exports = { skipTrack };