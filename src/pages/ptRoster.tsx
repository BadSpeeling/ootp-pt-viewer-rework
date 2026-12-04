import React from 'react';

import DataTable from 'react-data-table-component';
import { TableColumn } from 'react-data-table-component';
import { PtCard } from './ptCard';
import { Position, Bats, Throws, StatsType, PtCardRatings, PtCardRosterStatus, PtCardFilter } from '../userInterfaceTypes'

export function PtRoster () {

    const getPtRoster = async () => {

        const ptRoster = await window.electronAPI.getPtRoster({
            MinCardValue: ptCardFilter.MinCardValue ? parseInt(ptCardFilter.MinCardValue) : 0,
            MaxCardValue: ptCardFilter.MaxCardValue ? parseInt(ptCardFilter.MaxCardValue) : 0,
            OnlyLiveCardsFlag: ptCardFilter.OnlyLiveCardsFlag,
        });
        setPtRoster(ptRoster);

    };


    const [statsType, setStatsType] = React.useState(StatsType.BATTING);
    const [ptRoster, setPtRoster] = React.useState([] as PtCardRatings[]);
    const [selectedPtCard, setSelectedPtCard] = React.useState(null as PtCardRatings | null);
    const [ptCardFilter, setPtCardFilter] = React.useState({MinCardValue: "40", MaxCardValue: "105", OnlyLiveCardsFlag: false} as PtCardFilter);
    const [positionCheckbox, setPositionCheckbox] = React.useState({
        IsCCheckedFlag: false,
        Is1BCheckedFlag: false,
        Is2BCheckedFlag: false,
        Is3BCheckedFlag: false,
        IsSSCheckedFlag: false,
        IsLFCheckedFlag: false,
        IsCFCheckedFlag: false,
        IsRFCheckedFlag: false,        
    } as PositionCheckbox)

    const columns: TableColumn<PtCardRatings>[] = [
        { name: 'Card Title', cell: r => (r.CardStatus === PtCardRosterStatus.ACTIVE_ROSTER || r.CardStatus === PtCardRosterStatus.RESERVE_ROSTER) ? <b>{r.CardTitle}</b> : <div>{r.CardTitle}</div>, width: '30%' },
        { name: 'OVR', selector: r => r.CardValue, width: '5%' },
        { name: 'POS', selector: r => Position[r.Position], width: '5%' },
        { name: 'B', selector: r => Bats[r.Bats], width: '5%' },
        { name: 'T', selector: r => Throws[r.Throws], width: '5%' },
        ...getSummedRatings(statsType),
        ...getPositionRatings(positionCheckbox)
    ];
    
    const sortByRatings = (a: PtCardRatings, b: PtCardRatings) => {
        if (statsType === StatsType.PITCHING) {
            return b.TotalPitchingRating - a.TotalPitchingRating; 
        }
        else if (statsType === StatsType.BATTING) {
            return b.TotalBattingRating - a.TotalBattingRating;
        }
        else {
            return 0;
        }
    }

    const filteredPtRoster = ptRoster
        .filter(r => {

            if (statsType === StatsType.PITCHING) {
                return r.Position === 1;
            }
            else if (statsType === StatsType.BATTING) {
                return 1 === 1
                && (r.Position !== 1)
                && (!positionCheckbox.IsCCheckedFlag || r.RatingC)
                && (!positionCheckbox.Is1BCheckedFlag || r.Rating1B)
                && (!positionCheckbox.Is2BCheckedFlag || r.Rating2B)
                && (!positionCheckbox.Is3BCheckedFlag || r.Rating3B)
                && (!positionCheckbox.IsSSCheckedFlag || r.RatingSS)
                && (!positionCheckbox.IsLFCheckedFlag || r.RatingLF)
                && (!positionCheckbox.IsCFCheckedFlag || r.RatingCF)
                && (!positionCheckbox.IsRFCheckedFlag || r.RatingRF)
            }

        });

    return (
        <div>
            <div style={{width:"1140px"}}>
                <PreloadFilters ptCardFilter={ptCardFilter} setPtCardFilter={setPtCardFilter} onFilterSubmit={getPtRoster} />
                {
                    statsType === StatsType.BATTING && 
                    <div>
                        <input type="checkbox" checked={positionCheckbox.IsCCheckedFlag} onChange={(e) => {setPositionCheckbox({...positionCheckbox, IsCCheckedFlag: e.target.checked})}}/> C
                        <input type="checkbox" checked={positionCheckbox.Is1BCheckedFlag} onChange={(e) => {setPositionCheckbox({...positionCheckbox, Is1BCheckedFlag: e.target.checked})}}/> 1B
                        <input type="checkbox" checked={positionCheckbox.Is2BCheckedFlag} onChange={(e) => {setPositionCheckbox({...positionCheckbox, Is2BCheckedFlag: e.target.checked})}}/> 2B
                        <input type="checkbox" checked={positionCheckbox.Is3BCheckedFlag} onChange={(e) => {setPositionCheckbox({...positionCheckbox, Is3BCheckedFlag: e.target.checked})}}/> 3B
                        <input type="checkbox" checked={positionCheckbox.IsSSCheckedFlag} onChange={(e) => {setPositionCheckbox({...positionCheckbox, IsSSCheckedFlag: e.target.checked})}}/> SS
                        <input type="checkbox" checked={positionCheckbox.IsLFCheckedFlag} onChange={(e) => {setPositionCheckbox({...positionCheckbox, IsLFCheckedFlag: e.target.checked})}}/> LF
                        <input type="checkbox" checked={positionCheckbox.IsCFCheckedFlag} onChange={(e) => {setPositionCheckbox({...positionCheckbox, IsCFCheckedFlag: e.target.checked})}}/> CF
                        <input type="checkbox" checked={positionCheckbox.IsRFCheckedFlag} onChange={(e) => {setPositionCheckbox({...positionCheckbox, IsRFCheckedFlag: e.target.checked})}}/> RF
                    </div>
                }
                <div>
                    <select className="border-gray border-1 rounded-md" value={statsType} onChange={(e) => setStatsType(parseInt(e.target.value))}>
                        <option value={StatsType.BATTING}>Batting</option>
                        <option value={StatsType.PITCHING}>Pitching</option>
                    </select>
                </div>
                <DataTable columns={columns} data={filteredPtRoster.sort(sortByRatings)} onRowClicked={(row, e) => {
                    setSelectedPtCard(row);
                }} pagination />
            </div>
            {
                selectedPtCard && <PtCard ptCard={selectedPtCard} />
            }
            {
                filteredPtRoster
                    .sort((a,b) => {
                       
                        if (a.Position != b.Position) {
                            return a.Position - b.Position;
                        }

                        return b.CardValue - a.CardValue;

                    })
                    .map(myCard => <div>{myCard.CardTitle}</div>)
            }
        </div>
    )

}

type PreloadFiltersProps = {
    ptCardFilter: PtCardFilter,
    setPtCardFilter: React.Dispatch<React.SetStateAction<PtCardFilter>>,
    onFilterSubmit: () => Promise<void>,
}

function PreloadFilters ({ptCardFilter, setPtCardFilter, onFilterSubmit}: PreloadFiltersProps) {

    return (
        <div>
            <div>
                <div>
                    <div>Min CardValue</div>
                    <div><input value={ptCardFilter.MinCardValue} onChange={e => setPtCardFilter({...ptCardFilter, MinCardValue: e.target.value})} type="text"/></div>
                    <div>Max CardValue</div>
                    <div><input value={ptCardFilter.MaxCardValue} onChange={e => setPtCardFilter({...ptCardFilter, MaxCardValue: e.target.value})} type="text"/></div>
                </div>
                <div>
                    <div>Only Live Cards?</div>
                    <div><input checked={ptCardFilter.OnlyLiveCardsFlag} onChange={e => setPtCardFilter({...ptCardFilter, OnlyLiveCardsFlag: e.target.checked})} type="checkbox"/></div>
                </div>
            </div>
            <div>
                <button onClick={onFilterSubmit}>Submit</button>
            </div>
        </div>
    )
}

function getSummedRatings (statsType: StatsType) {

    if (statsType === StatsType.PITCHING) {
        const ret: TableColumn<PtCardRatings>[] = [
            { name: 'Total Pitching', selector: r => r.TotalPitchingRating, sortable: true, width:'50%'}
        ]
        return ret;
    }
    else if (statsType === StatsType.BATTING) {
        const ret: TableColumn<PtCardRatings>[] = [    
            { name: 'Total Batting', selector: r => r.TotalBattingRating, sortable: true, width:'12.5%'},
            { name: 'On Base', selector: r => r.OnBaseRating, sortable: true, width:'12.5%'},
            { name: 'Slugging', selector: r => r.SluggingRating, sortable: true, width:'12.5%'},
            { name: 'TTO', selector: r => r.ThreeTrueRating, sortable: true, width:'12.5%'}
        ];
        return ret;  
    }
    else {
        return [];
    }

}

function getPositionRatings (positionFilter: PositionCheckbox) {

    const positionColumns: TableColumn<PtCardRatings>[] = [];

    if (positionFilter.IsCCheckedFlag) {
        positionColumns.push({ name: 'C Rating', selector: r => r.RatingC, sortable: true})
    }
    if (positionFilter.Is1BCheckedFlag) {
        positionColumns.push({ name: '1B Rating', selector: r => r.Rating1B, sortable: true})
    }
    if (positionFilter.Is2BCheckedFlag) {
        positionColumns.push({ name: '2B Rating', selector: r => r.Rating2B, sortable: true})
    }
    if (positionFilter.Is3BCheckedFlag) {
        positionColumns.push({ name: '3B Rating', selector: r => r.Rating3B, sortable: true})
    }
    if (positionFilter.IsSSCheckedFlag) {
        positionColumns.push({ name: 'SS Rating', selector: r => r.RatingSS, sortable: true})
    }
    if (positionFilter.IsLFCheckedFlag) {
        positionColumns.push({ name: 'LF Rating', selector: r => r.RatingLF, sortable: true})
    }
    if (positionFilter.IsCFCheckedFlag) {
        positionColumns.push({ name: 'CF Rating', selector: r => r.RatingCF, sortable: true})
    }
    if (positionFilter.IsRFCheckedFlag) {
        positionColumns.push({ name: 'RF Rating', selector: r => r.RatingRF, sortable: true})
    }

    return positionColumns;

}

type PositionCheckbox = {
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