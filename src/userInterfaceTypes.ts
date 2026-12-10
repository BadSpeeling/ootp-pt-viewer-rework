import { Position, Bats, Throws, PtCardRosterStatus, StatsType } from './backend/enums'

export { PtCardRosterStatus, ImportCardResult, Position, Bats, Throws, StatsType, PtDataExportState, PtRosterState } from './backend/enums'

export enum CurrentPage {
    LANDING,CARD_IMPORTER,STATS_IMPORTER,TOURNAMENT_STATS,PT_ROSTER,TOURNAMENT_RESULT,
}

export interface LiveUpdate {
    LiveUpdateID: number,
    EffectiveDate: string,
}

export interface PtDataFolder {
    ptFolderPath: string[],
    ptDataFolderPath: string[],
}

export interface PtDataFile extends PtDataFolder {
    fileName: string,
    filePath: string[],
    description: string,
    tournamentStartDate: string,
    isIncludedFlag: boolean,
    onlyMyTeamFlag: boolean,
    dataSaveStatus: TournamentFolderImportStatus,
}

export enum TournamentFolderImportStatus {
    None, Pending, Successful, Failure,
}

export interface TournamentType {
    TournamentTypeID: number,
    TournamentName: string,
}

export interface TournamentResult {
    TournamentRecord: TournamentRecord,
    TournamentBattingStats: TournamentBattingStats[],
    TournamentPitchingStats: TournamentPitchingStats[],
}

export interface TimeframeTournamentResults {
    TournamentRecords: TournamentRecord[],
    TournamentBattingStats: TournamentBattingStats[],
    TournamentPitchingStats: TournamentPitchingStats[],
}

export interface TournamentBattingStats {
    CardTitle: string,
    CardValue: number,
    Position: Position,
    Bats: Bats,
    PA: number,
    AVG: number,
    OBP: number,
    SLG: number,
    OPS: number,
}

export interface TournamentPitchingStats {
    CardTitle: string,
    CardValue: number,
    Throws: Throws,
    G: number,
    GS: number,
    'K/9': number,
    'BB/9': number,
    'HR/9': number,
    'H/9': number,
    ERA: number,
}

export interface TournamentRecord {
    W: number,
    L: number,
    StatsBatchID: number,
    TeamName: string,
    TournamentTypeID: number,
    TournamentName: string,
    TournamentStartDate: string,
}

export interface PtCardRatings {
    CardStatus: PtCardRosterStatus, 
    CardTitle: string, 
    PtCardID: number,
    CardValue: number, 
    Position: Position, 
    Bats: Bats, 
    Throws: Throws, 
    AvoidKs: number, 
    BABIP: number, 
    Gap: number, 
    Power: number, 
    Eye: number, 
    Stuff: number, 
    pHR: number, 
    pBABIP: number, 
    Control: number, 
    Stamina: number, 
    CatcherAbil: number, 
    CatcherArm: number, 
    CatcherFrame: number, 
    InfieldArm: number, 
    InfieldError: number, 
    InfieldRange: number, 
    DP: number,
    OFRange: number, 
    OFArm: number, 
    OFError: number,
    TotalBattingRating: number,
    TotalPitchingRating: number,
    OnBaseRating: number,
    SluggingRating: number,
    ThreeTrueRating: number,
    RatingC: number,
    Rating1B: number,
    Rating2B: number,
    Rating3B: number,
    RatingSS: number,
    RatingLF: number,
    RatingCF: number,
    RatingRF: number,
}

export interface PtCardFilters {
    MinCardValue: string,
    MaxCardValue: string,
    OnlyLiveCardsFlag: boolean,
}

export interface PostPtCardLoadFilters {
    StatsType: StatsType,
    PositionCheckbox: PositionCheckbox,
    MinTotalBattingRating: number,
    MinTotalPitchingRating: number,
    OnlyMyCardsFilterFlag: boolean,
}

export interface PositionCheckbox {
    IsCCheckedFlag: boolean,
    Is1BCheckedFlag: boolean,
    Is2BCheckedFlag: boolean,
    Is3BCheckedFlag: boolean,
    IsSSCheckedFlag: boolean,
    IsLFCheckedFlag: boolean,
    IsCFCheckedFlag: boolean,
    IsRFCheckedFlag: boolean,
    IsDHCheckedFlag: boolean,
}