import { Database } from "./backend/database/Database";

import { LiveUpdateRepository, PtRosterRepository, TournamentRepository, TournamentTypeRepository } from './backend/database/repositories/';
import { mapLiveUpdate, mapPtRoster, mapTournamentTypes } from './backend/mappers';
import { LiveUpdate, TournamentType, PtCardRatings } from './userInterfaceTypes';
import { OotpDataExport } from "./backend/export-stats";
import { GetLatestTournamentRecordsQuery, GetPtRosterQuery, GetTimeframeTournamentRecordsQuery, GetTournamentResultQuery } from "./backend/database/repositories/types";

export async function getLiveUpdatesHandlerAsync (database: Database): Promise<LiveUpdate[]> {

	const liveUpdateRepo = new LiveUpdateRepository(database);
	const liveUpdates = await liveUpdateRepo.getLiveUpdates();

	return liveUpdates.map(lu => mapLiveUpdate(lu));

}

export async function createLiveUpdateHandlerAsync (database: Database, liveUpdateEffectiveDate: string): Promise<LiveUpdate> {
    
    const liveUpdateRepo = new LiveUpdateRepository(database);
	const liveUpdate = await liveUpdateRepo.createLiveUpdate(liveUpdateEffectiveDate);

	return mapLiveUpdate(liveUpdate);

}

export async function getTournamentTypesHandlerAsync (database: Database): Promise<TournamentType[]> {

	const tournamentTypeRepo = new TournamentTypeRepository(database);
	const tournamentTypes = await tournamentTypeRepo.getTournamentTypes();

	return mapTournamentTypes(tournamentTypes);

}

export async function getPtRosterHandlerAsync (database: Database, exportedPtRoster: OotpDataExport, ptRosterQuery: GetPtRosterQuery): Promise<PtCardRatings[]> {

	const ptRosterRepo = new PtRosterRepository(database, exportedPtRoster);
	const ptRoster = await ptRosterRepo.loadPtRoster(ptRosterQuery);
	return mapPtRoster(ptRoster);

}

export async function getLatestTournamentRecordsHandlerAsync (database: Database, query: GetLatestTournamentRecordsQuery) {

	const repo = new TournamentRepository(database);
    const tournamentResults = await repo.getLatestTournamentRecords(query);
    return tournamentResults;

}

export async function getTimeframeTournamentResultsHandlerAsync (database: Database, query: GetTimeframeTournamentRecordsQuery) {

	const repo = new TournamentRepository(database);
    const tournamentResults = await repo.getTimeframeTournamentResultsAsync(query);
    return tournamentResults;

}

export async function getTimeframeTournamentRecordsHandlerAsync (database: Database, query: GetTimeframeTournamentRecordsQuery) {

	const repo = new TournamentRepository(database);
    const tournamentResults = await repo.getTimeframeTournamentRecords(query);
    return tournamentResults;

}

export async function deleteTournamentHandlerAsync (database: Database, statsBatchID: number) {

	const repo = new TournamentRepository(database);
	await repo.deleteTournamentAsync(statsBatchID);

}

export async function getTournamentResultHandlerAsync (database: Database, query: GetTournamentResultQuery) {
	
	const repo = new TournamentRepository(database);
	return await repo.getTournamentResultAsync(query);

}