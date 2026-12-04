import { Position, Bats, Throws, PtCardRosterStatus } from "../../enums";

export interface CreateStatsBatchCommand {
    TournamentTypeID: number,
    Description: string,
    TournamentStartDate: string,
}

export interface GetTimeframeTournamentRecordsQuery {
    TournamentTypeID: number,
    MyTeamName: string,
    StartDate: string|null,
    EndDate: string|null,
}

export interface GetLatestTournamentRecordsQuery {
    TeamName: string,
    TournamentCount: number
}

export interface GetTournamentResultQuery {
    StatsBatchID: number,
    MyTeamName: string,
}

export interface GetPtRosterQuery {
    MinCardValue: number,
    MaxCardValue: number,
    OnlyLiveCardsFlag: boolean,
}

export interface PtRosterResult {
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
    Height: number, 
    OFRange: number, 
    OFArm: number, 
    OFError: number,
    LearnC: number,
    Learn1B: number,
    Learn2B: number,
    Learn3B: number,
    LearnSS: number,
    LearnLF: number,
    LearnCF: number,
    LearnRF: number,
}