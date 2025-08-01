function stopPlayer(player) {
    if (!player) {
        return { success: false, message: 'Não há nenhum player ativo.' };
    }
    player.set('manuallyStopped', true);
    player.destroy();
    
    return { success: true, message: '⏹️ Música parada e fila limpa.' };
}

module.exports = { stopPlayer };