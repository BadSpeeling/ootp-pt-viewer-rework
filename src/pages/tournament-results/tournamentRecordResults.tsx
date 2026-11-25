import { TournamentRecord, TournamentResult } from "../../userInterfaceTypes"

type TournamentRecordResultsProps = {
    tournamentResults: TournamentRecord[],
    showTournamentName: boolean,
    setTournamentResult: React.Dispatch<React.SetStateAction<TournamentResult | null>> | undefined,
}

export function TournamentRecordResults ({tournamentResults, showTournamentName, setTournamentResult}: TournamentRecordResultsProps) {

    const loadTournamentResult = async (statsBatchID: number) => {

        if (setTournamentResult) {
            const tournamentResult = await window.electronAPI.getTournamentResult(statsBatchID);
            setTournamentResult(tournamentResult);
        }

    }

    return (
        <div style={{height:"200px",overflowY:"auto"}}>
            <table>
                <tr>
                    {showTournamentName ? <th>Tournament</th> : <></>}
                    <th>Date</th>
                    <th>W</th>
                    <th>L</th>
                </tr>
                { tournamentResults.map( t => {
                    return (
                        <tr onClick={_ => loadTournamentResult(t.StatsBatchID)}>
                            {showTournamentName ? <td>{t.TournamentName}</td> : <></>}
                            <td>{t.TournamentStartDate}</td>
                            <td>{t.W}</td>
                            <td>{t.L}</td>
                        </tr>
                    )
                }) }
            </table>
        </div>
    )

}