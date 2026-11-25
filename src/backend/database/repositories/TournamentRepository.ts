import { Database } from "../Database";
import { Repository } from "./Repository";
import { GetLatestTournamentRecordsQuery, GetTimeframeTournamentRecordsQuery as GetTimeframeTournamentResultsQuery, GetTournamentResultQuery } from "./types";
import { TournamentRecord, TournamentBattingStats, TournamentPitchingStats, TournamentResult, TimeframeTournamentResults } from '../../../userInterfaceTypes';
import { TournamentBattingStatsSum, TournamentPitchingStatsSum } from '../../types'

export class TournamentRepository extends Repository {

    constructor (database: Database) {
        super(database);
    }

    public async deleteTournamentAsync (statsBatchID: number) {

        const script = `
BEGIN TRANSACTION;
DELETE FROM BattingStats WHERE StatsBatchID = ${statsBatchID};
DELETE FROM PitchingStats WHERE StatsBatchID = ${statsBatchID};
DELETE FROM StatsBatch WHERE StatsBatchID = ${statsBatchID};
		`

		try {
        	await this.database.openConnection();
        	await this.database.execute(script);
			await this.database.execute('COMMIT;');        	
		}
		catch (err) {
			await this.database.execute('ROLLBACK;');
			throw Error (`Failed deleting tournament stats for StatsBatch ${statsBatchID}: ${(err as Error).message}`);
		}
		finally {
			await this.database.closeConnection();
		}

    }

	public async getTimeframeTournamentRecords (query: GetTimeframeTournamentResultsQuery): Promise<TournamentRecord[]> {

		try {
			await this.database.openConnection();
			await this.database.execute(this.statsBatchLoadSeriesScript(query.StartDate, query.EndDate, query.TournamentTypeID));
			await this.database.execute(this.loadRawPitchingTournamentResultScript());
			const tournamentRecords = await this.database.getAllMapped<TournamentRecord>(this.getTournamentWinResults());

			return this.getTeamRecordResults(tournamentRecords, query.MyTeamName);
		}
		finally {
			await this.database.closeConnection();
		}

	}

	public async getLatestTournamentRecords (query: GetLatestTournamentRecordsQuery): Promise<TournamentRecord[]> {

		try {
			await this.database.openConnection();
			await this.database.execute(this.statsBatchLoadLatestScript(query.TournamentCount));
			await this.database.execute(this.loadRawPitchingTournamentResultScript());
			const tournamentRecord = await this.database.getAllMapped<TournamentRecord>(this.getTournamentWinResults());

			return this.getTeamRecordResults(tournamentRecord, query.TeamName);
		}
		finally {
			await this.database.closeConnection();
		}

	}

	public async getTimeframeTournamentResultsAsync (query: GetTimeframeTournamentResultsQuery): Promise<TimeframeTournamentResults> { 

		try {
			await this.database.openConnection();
			await this.database.execute(this.statsBatchLoadSeriesScript(query.StartDate, query.EndDate, query.TournamentTypeID));
			await this.database.execute(this.loadRawPitchingTournamentResultScript());
			const tournamentRecords = await this.database.getAllMapped<TournamentRecord>(this.getTournamentWinResults());
			const teamTournamentRecords = this.getTeamRecordResults(tournamentRecords, query.MyTeamName);
			
			const tournamentPitchingTotals = await this.database.getAllMapped<TournamentPitchingStatsSum>(this.getTournamentPitchingTotalsScript("ANY"));
			const tournamentBattingTotals = await this.database.getAllMapped<TournamentBattingStatsSum>(this.getTournamentBattingTotalsScript("ANY"));

			const tournamentBattingResult = this.addBattingRateStats(tournamentBattingTotals);
			const tournamentPitchingResult = this.addPitchingRateStats(tournamentPitchingTotals);

			return {
				TournamentRecords: teamTournamentRecords,
				TournamentBattingStats: tournamentBattingResult,
				TournamentPitchingStats: tournamentPitchingResult,
			}
		}
		finally {
			await this.database.closeConnection();
		}

	}

	public async getTournamentResultAsync (query: GetTournamentResultQuery): Promise<TournamentResult>  {

		try {
			await this.database.openConnection();
			await this.database.execute(this.statsBatchLoadSingleScript(query.StatsBatchID));
			await this.database.execute(this.loadRawPitchingTournamentResultScript());
			const tournamentRecords = await this.database.getAllMapped<TournamentRecord>(this.getTournamentWinResults());
			const teamTournamentRecord = this.getTeamRecordResult(tournamentRecords, query.MyTeamName);
			
			const tournamentPitchingTotals = await this.database.getAllMapped<TournamentPitchingStatsSum>(this.getTournamentPitchingTotalsScript("ANY"));
			const tournamentBattingTotals = await this.database.getAllMapped<TournamentBattingStatsSum>(this.getTournamentBattingTotalsScript("ANY"));

			const tournamentBattingResult = this.addBattingRateStats(tournamentBattingTotals);
			const tournamentPitchingResult = this.addPitchingRateStats(tournamentPitchingTotals);

			return {
				TournamentRecord: teamTournamentRecord,
				TournamentBattingStats: tournamentBattingResult,
				TournamentPitchingStats: tournamentPitchingResult,
			}
		}
		finally {
			await this.database.closeConnection();
		}

	}

	private getTeamRecordResults (tournamentRecords: TournamentRecord[], teamName: string) {

		const tournamentRecord = tournamentRecords.filter(tr => tr.TeamName === teamName);

		if (tournamentRecord.length > 0) {
			return tournamentRecord;
		}
		else {
			throw Error("Could not find " + teamName + " in record result");
		}

	}

	private getTeamRecordResult (tournamentRecords: TournamentRecord[], teamName: string) {
		
		const teamRecordResults = this.getTeamRecordResults(tournamentRecords, teamName);
		
		if (teamRecordResults.length === 1) {
			return teamRecordResults[0];
		}
		else {
			throw Error("Only 1 record result was expected");
		}

	}

	private loadRawPitchingTournamentResultScript () {
		return `
create table temp.TournamentPitchingStats as
select ps.StatsBatchID,PtCardID,TeamName,W,L,G,GS,K,BB,HR,HA,ER,round([IP],0) * 3 + (case when instr(cast([IP] as text),'.') = 0 then 0 else substr(cast([IP] as text), instr(cast([IP] as text),'.')+1) end) Outs
from PitchingStats ps
join temp.CurrentStatsBatch t on ps.StatsBatchID = t.StatsBatchID
		`
	}

	private getTournamentWinResults () {
		return `
select r.*, tt.Name TournamentName, TeamName, sb.TournamentStartDate
from (
	select SUM(W) W, SUM(L) L, StatsBatchID, TeamName
	from temp.TournamentPitchingStats
	group by StatsBatchID, TeamName
) r
join StatsBatch sb on sb.StatsBatchID = r.StatsBatchID
join TournamentType tt on sb.TournamentTypeID = tt.TournamentTypeID
order by UNIXEPOCH(sb.TournamentStartDate) DESC
		`
	}

	private getTournamentPitchingTotalsScript (teamName: string|'ANY') {
		return `
select c.CardTitle, c.PtCardID, c.CardValue, c.Position, c.Throws, SummedStats.*
from (
	select PtCardID, SUM(G) G, SUM(GS) GS, SUM(K) K, SUM(BB) BB, SUM(HR) HR, SUM(HA) HA, SUM(ER) ER, SUM(Outs) Outs
    from temp.TournamentPitchingStats
	where 1=1
	${teamName != 'ANY' ? `AND TeamName = '${teamName}'` : ''}	
	group by PtCardID
) SummedStats
join PtCard c on SummedStats.PtCardID = c.PtCardID
ORDER BY SummedStats.Outs DESC
		`
	}

	private getTournamentBattingTotalsScript (teamName: string|'ANY') {
		return `
select c.PtCardID, c.CardTitle, c.CardValue, c.Position, c.Bats, SummedStats.*
from (
	select PtCardID, SUM([G]) [G], SUM([GS]) [GS], SUM([PA]) [PA], SUM([AB]) [AB], SUM([H]) [H], SUM([HR]) [HR], SUM([BB]) [BB], SUM([IBB]) [IBB], SUM([HP]) [HP], SUM([SH]) [SH], SUM([SF]) [SF], SUM([SO]) [SO], SUM([TB]) [TB], ROUND(SUM([WAR]),1) [WAR], SUM([SB]) [SB], SUM([CS]) [CS]
	from BattingStats bs
	join temp.CurrentStatsBatch t on bs.StatsBatchID = t.StatsBatchID
	where 1=1
	${teamName != 'ANY' ? `AND TeamName = '${teamName}'` : ''}	
	group by bs.PtCardID
) SummedStats
join PtCard c on SummedStats.PtCardID = c.PtCardID
order by SummedStats.PA DESC
		`
	}

	private addBattingRateStats (summedStats: TournamentBattingStatsSum[]): TournamentBattingStats[] {

		return summedStats.map(stats => {
		
			const computedStats1 = {
				...stats,
				"AVG": parseFloat(((stats.H) / (stats.AB)).toFixed(3)),
				"OBP": parseFloat(((stats.H + stats.BB + stats.IBB + stats.HP) / (stats.AB + stats.BB + stats.IBB + stats.HP + stats.SF)).toFixed(3)),
				"SLG": parseFloat(((stats.TB) / (stats.AB)).toFixed(3)),
			}

			return {
				...computedStats1,
				"ISO": parseFloat((computedStats1.SLG - computedStats1.AVG).toFixed(3)),
				"OPS": parseFloat((computedStats1.SLG + computedStats1.OBP).toFixed(3)), 
			}

		});

	}

	private addPitchingRateStats (summedStats: TournamentPitchingStatsSum[]): TournamentPitchingStats[] {

        return summedStats.map(stats => {
        
            return {
                ...stats,
                "K/9": parseFloat((((stats.K / (stats.Outs / 3)) * 9).toFixed(3))),
                "BB/9": parseFloat((((stats.BB / (stats.Outs / 3)) * 9).toFixed(3))),
                "HR/9": parseFloat((((stats.HR / (stats.Outs / 3)) * 9).toFixed(3))),
                "H/9": parseFloat((((stats.HA / (stats.Outs / 3)) * 9).toFixed(3))),
                "ERA": parseFloat((((stats.ER / (stats.Outs / 3)) * 9).toFixed(3))),
                "IP": parseFloat(Math.floor(stats.Outs / 3) + '.' + stats.Outs % 3)
            }

        });

	}

	private statsBatchLoadSingleScript (statsBatchID: number) {
		return `
CREATE TABLE temp.CurrentStatsBatch AS 
SELECT StatsBatchID,TournamentTypeID,TournamentStartDate,Timestamp
FROM StatsBatch
WHERE StatsBatchID = ${statsBatchID}
ORDER BY UNIXEPOCH(TournamentStartDate) DESC, TournamentTypeID ASC		
		`		
	}

	private statsBatchLoadLatestScript (tournamentCount: number) {
		return `
CREATE TABLE temp.CurrentStatsBatch AS 
SELECT StatsBatchID,TournamentTypeID,TournamentStartDate,Timestamp
FROM StatsBatch
ORDER BY UNIXEPOCH(TournamentStartDate) DESC, TournamentTypeID ASC		
LIMIT ${tournamentCount}
		`
	}

	private statsBatchLoadSeriesScript (startDate: string|null, endDate: string|null, tournamentTypeID: number) {
		return `
CREATE TABLE temp.CurrentStatsBatch AS 
SELECT StatsBatchID,TournamentTypeID,TournamentStartDate,Timestamp
FROM StatsBatch
WHERE TournamentTypeID = ${tournamentTypeID}
${startDate ? `AND UNIXEPOCH(TournamentStartDate) >= UNIXEPOCH('${startDate}')` : ''}
${endDate ? `AND UNIXEPOCH(TournamentStartDate) <= UNIXEPOCH('${endDate}')` : ''}
ORDER BY UNIXEPOCH(TournamentStartDate) DESC				
		`
	}

}