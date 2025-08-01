function pauseTrack(player) {
    if (!player || !player.currentTrack) {
        return { success: false, message: 'Não há nada tocando para pausar.' };
    }
    if (player.isPaused) {
        return { success: false, message: 'A música já está pausada.' };
    }

    player.pause(true);
    return { success: true, message: '⏸️ Música pausada.' };
}

module.exports = { pauseTrack };