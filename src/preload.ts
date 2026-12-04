// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
import { contextBridge, ipcRenderer } from 'electron/renderer'
import { ImportStatFileRequest } from './backend/types';
import { BattingStatsFilter, PitchingStatsFilter } from './backend/stats-reading';
import { GetLatestTournamentRecordsQuery, GetPtRosterQuery, GetTimeframeTournamentRecordsQuery } from './backend/database/repositories/types';

contextBridge.exposeInMainWorld('electronAPI', {
    
    get: () => ipcRenderer.invoke('get'),
    getLiveUpdates: () => ipcRenderer.invoke('getLiveUpdates'),
    importCards: () => ipcRenderer.invoke('importCards'),
    createLiveUpdate: (liveUpdateEffectiveDate: string) => ipcRenderer.invoke('createLiveUpdate', liveUpdateEffectiveDate),
    getExportedPtDataFiles: () => ipcRenderer.invoke('getExportedPtDataFiles'),
    importTournamentFile: (request: ImportStatFileRequest) => ipcRenderer.invoke('importTournamentFile', request),
    getTournamentTypes: () => ipcRenderer.invoke('getTournamentTypes'),
    clearPtDataFolder: (ptDataFolderPath: string[]) => ipcRenderer.invoke('clearPtDataFolder', ptDataFolderPath),
    getTournamentBattingStats: (battingStatsFilter: BattingStatsFilter) => ipcRenderer.invoke('getTournamentBattingStats', battingStatsFilter),
    getTournamentPitchingStats: (pitchingStatsFilter: PitchingStatsFilter) => ipcRenderer.invoke('getTournamentPitchingStats', pitchingStatsFilter),
    getLatestTournamentRecords: (query: GetLatestTournamentRecordsQuery) => ipcRenderer.invoke('getLatestTournamentRecords', query),
    getTimeframeTournamentResults: (query: GetTimeframeTournamentRecordsQuery) => ipcRenderer.invoke('getTimeframeTournamentResults', query),
    getPtRoster: (query: GetPtRosterQuery) => ipcRenderer.invoke('getPtRoster', query),
    getTournamentResult: (statsBatchID: number) => ipcRenderer.invoke('getTournamentResult', statsBatchID),

});