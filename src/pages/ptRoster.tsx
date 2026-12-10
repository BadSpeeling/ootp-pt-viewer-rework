import React from 'react';

import DataTable from 'react-data-table-component';
import { TableColumn } from 'react-data-table-component';
import { PtCard } from './ptCard';
import { Position, Bats, Throws, StatsType, PtCardRatings, PtCardRosterStatus, PtCardFilters, PostPtCardLoadFilters, PositionCheckbox, PtRosterState } from '../userInterfaceTypes'

export function PtRoster () {

    const getPtRoster = async () => {

        const ptRoster = await window.electronAPI.getPtRoster({
            MinCardValue: ptCardFilters.MinCardValue ? parseInt(ptCardFilters.MinCardValue) : 0,
            MaxCardValue: ptCardFilters.MaxCardValue ? parseInt(ptCardFilters.MaxCardValue) : 0,
            OnlyLiveCardsFlag: ptCardFilters.OnlyLiveCardsFlag,
        });
        setPtRoster(ptRoster);
        setPtRosterState(PtRosterState.ROSTER_LOADED);
    };

    const [ptRosterState, setPtRosterState] = React.useState(PtRosterState.SET_PRELOAD_FILTERS);

    const [ptRoster, setPtRoster] = React.useState([] as PtCardRatings[]);
    const [selectedPtCard, setSelectedPtCard] = React.useState(null as PtCardRatings | null);

    const [ptCardFilters, setPtCardFilters] = React.useState({MinCardValue: "40", MaxCardValue: "105", OnlyLiveCardsFlag: false} as PtCardFilters);
    const [postPtCardLoadFilters, setPostPtCardLoadFilters] = React.useState({
        StatsType: StatsType.BATTING,
        PositionCheckbox: {
            IsCCheckedFlag: false,
            Is1BCheckedFlag: false,
            Is2BCheckedFlag: false,
            Is3BCheckedFlag: false,
            IsSSCheckedFlag: false,
            IsLFCheckedFlag: false,
            IsCFCheckedFlag: false,
            IsRFCheckedFlag: false,        
        },
        MinTotalBattingRating: 0,
        MinTotalPitchingRating: 0,
        OnlyMyCardsFilterFlag: false,
    } as PostPtCardLoadFilters);

    const columns: TableColumn<PtCardRatings>[] = [
        { name: 'Card Title', cell: r => (r.CardStatus === PtCardRosterStatus.ACTIVE_ROSTER || r.CardStatus === PtCardRosterStatus.RESERVE_ROSTER) ? <b>{r.CardTitle}</b> : <div>{r.CardTitle}</div>, width: '30%' },
        { name: 'OVR', selector: r => r.CardValue, width: '5%' },
        { name: 'POS', selector: r => Position[r.Position], width: '5%' },
        { name: 'B', selector: r => Bats[r.Bats], width: '5%' },
        { name: 'T', selector: r => Throws[r.Throws], width: '5%' },
        ...getSummedRatings(postPtCardLoadFilters.StatsType),
        ...getPositionRatings(postPtCardLoadFilters.PositionCheckbox),
    ];
    
    const sortByRatings = (a: PtCardRatings, b: PtCardRatings) => {
        if (postPtCardLoadFilters.StatsType === StatsType.PITCHING) {
            return b.TotalPitchingRating - a.TotalPitchingRating; 
        }
        else if (postPtCardLoadFilters.StatsType === StatsType.BATTING) {
            return b.TotalBattingRating - a.TotalBattingRating;
        }
        else {
            return 0;
        }
    }

    const filteredPtRoster = ptRoster
        .filter(r => {

            if (postPtCardLoadFilters.StatsType === StatsType.PITCHING) {
                return r.Position === 1;
            }
            else if (postPtCardLoadFilters.StatsType === StatsType.BATTING) {
                return 1 === 1
                && (r.Position !== 1)
                && (!postPtCardLoadFilters.PositionCheckbox.IsCCheckedFlag || r.RatingC)
                && (!postPtCardLoadFilters.PositionCheckbox.Is1BCheckedFlag || r.Rating1B)
                && (!postPtCardLoadFilters.PositionCheckbox.Is2BCheckedFlag || r.Rating2B)
                && (!postPtCardLoadFilters.PositionCheckbox.Is3BCheckedFlag || r.Rating3B)
                && (!postPtCardLoadFilters.PositionCheckbox.IsSSCheckedFlag || r.RatingSS)
                && (!postPtCardLoadFilters.PositionCheckbox.IsLFCheckedFlag || r.RatingLF)
                && (!postPtCardLoadFilters.PositionCheckbox.IsCFCheckedFlag || r.RatingCF)
                && (!postPtCardLoadFilters.PositionCheckbox.IsRFCheckedFlag || r.RatingRF)
            }

        })
        .filter(r => {
            return !postPtCardLoadFilters.OnlyMyCardsFilterFlag || (r.CardStatus === PtCardRosterStatus.ACTIVE_ROSTER || r.CardStatus === PtCardRosterStatus.RESERVE_ROSTER)
        })
        .filter(r => {
            return postPtCardLoadFilters.MinTotalBattingRating === 0 || r.TotalBattingRating >= postPtCardLoadFilters.MinTotalBattingRating;
        })        
        .filter(r => {
            return postPtCardLoadFilters.MinTotalPitchingRating === 0 || r.TotalPitchingRating >= postPtCardLoadFilters.MinTotalPitchingRating;
        });

    

    return (
        <div>
            <div style={{width:"1140px"}}>
                { ptRosterState === PtRosterState.SET_PRELOAD_FILTERS && <PreloadFilters ptCardFilter={ptCardFilters} setPtCardFilter={setPtCardFilters} onFilterSubmit={getPtRoster} /> }
                { ptRosterState === PtRosterState.ROSTER_LOADED && <PostloadFilters postLoadFilters={postPtCardLoadFilters} setPostLoadFilters={setPostPtCardLoadFilters} maxTotalBattingRating={filteredPtRoster.length > 0 ? filteredPtRoster.map(r => r.TotalBattingRating).reduce((p, c) => Math.max(p, c)) : 0} maxTotalPitchingRating={filteredPtRoster.length > 0 ? filteredPtRoster.map(r => r.TotalPitchingRating).reduce((p, c) => Math.max(p, c)): 0} setPtRosterState={setPtRosterState} /> }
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
    ptCardFilter: PtCardFilters,
    setPtCardFilter: React.Dispatch<React.SetStateAction<PtCardFilters>>,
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

type PostloadFiltersProps = {
    postLoadFilters: PostPtCardLoadFilters,
    setPostLoadFilters: React.Dispatch<React.SetStateAction<PostPtCardLoadFilters>>,
    maxTotalBattingRating: number,
    maxTotalPitchingRating: number,
    setPtRosterState: React.Dispatch<React.SetStateAction<PtRosterState>>,
}

function PostloadFilters ({postLoadFilters, setPostLoadFilters, maxTotalBattingRating, maxTotalPitchingRating, setPtRosterState}: PostloadFiltersProps) {

    return (
        <div>
            {
                postLoadFilters.StatsType === StatsType.BATTING && 
                <div>
                    <input type="checkbox" checked={postLoadFilters.PositionCheckbox.IsCCheckedFlag}  onChange={(e) => {setPostLoadFilters({...postLoadFilters, PositionCheckbox: { ...postLoadFilters.PositionCheckbox, IsCCheckedFlag: e.target.checked}})}}/> C
                    <input type="checkbox" checked={postLoadFilters.PositionCheckbox.Is1BCheckedFlag} onChange={(e) => {setPostLoadFilters({...postLoadFilters, PositionCheckbox: { ...postLoadFilters.PositionCheckbox, Is1BCheckedFlag: e.target.checked}})}}/> 1B
                    <input type="checkbox" checked={postLoadFilters.PositionCheckbox.Is2BCheckedFlag} onChange={(e) => {setPostLoadFilters({...postLoadFilters, PositionCheckbox: { ...postLoadFilters.PositionCheckbox, Is2BCheckedFlag: e.target.checked}})}}/> 2B
                    <input type="checkbox" checked={postLoadFilters.PositionCheckbox.Is3BCheckedFlag} onChange={(e) => {setPostLoadFilters({...postLoadFilters, PositionCheckbox: { ...postLoadFilters.PositionCheckbox, Is3BCheckedFlag: e.target.checked}})}}/> 3B
                    <input type="checkbox" checked={postLoadFilters.PositionCheckbox.IsSSCheckedFlag} onChange={(e) => {setPostLoadFilters({...postLoadFilters, PositionCheckbox: { ...postLoadFilters.PositionCheckbox, IsSSCheckedFlag: e.target.checked}})}}/> SS
                    <input type="checkbox" checked={postLoadFilters.PositionCheckbox.IsLFCheckedFlag} onChange={(e) => {setPostLoadFilters({...postLoadFilters, PositionCheckbox: { ...postLoadFilters.PositionCheckbox, IsLFCheckedFlag: e.target.checked}})}}/> LF
                    <input type="checkbox" checked={postLoadFilters.PositionCheckbox.IsCFCheckedFlag} onChange={(e) => {setPostLoadFilters({...postLoadFilters, PositionCheckbox: { ...postLoadFilters.PositionCheckbox, IsCFCheckedFlag: e.target.checked}})}}/> CF
                    <input type="checkbox" checked={postLoadFilters.PositionCheckbox.IsRFCheckedFlag} onChange={(e) => {setPostLoadFilters({...postLoadFilters, PositionCheckbox: { ...postLoadFilters.PositionCheckbox, IsRFCheckedFlag: e.target.checked}})}}/> RF
                </div>
            }
            <div>
                {
                    postLoadFilters.StatsType === StatsType.BATTING && 
                    <div>
                        <div>{postLoadFilters.MinTotalBattingRating != 0 ? postLoadFilters.MinTotalBattingRating : ""}</div>
                        <input type="range" step="25" min="0" max={maxTotalBattingRating} value={postLoadFilters.MinTotalBattingRating} onChange={(e) => setPostLoadFilters({...postLoadFilters, MinTotalBattingRating: parseInt(e.target.value)})} /> 
                    </div>
                }
            </div>
            <div>
                {
                    postLoadFilters.StatsType === StatsType.PITCHING && 
                    <div>
                        <div>{postLoadFilters.MinTotalPitchingRating != 0 ? postLoadFilters.MinTotalPitchingRating : ""}</div>
                        <input type="range" step="25" min="0" max={maxTotalPitchingRating} value={postLoadFilters.MinTotalPitchingRating} onChange={(e) => setPostLoadFilters({...postLoadFilters, MinTotalPitchingRating: parseInt(e.target.value)})} /> 
                    </div>
                }
            </div>
            <div>
                My Cards <input type="checkbox" checked={postLoadFilters.OnlyMyCardsFilterFlag} onChange={e => setPostLoadFilters({...postLoadFilters, OnlyMyCardsFilterFlag: e.target.checked})} />
            </div>
            <div>
                <select className="border-gray border-1 rounded-md" value={postLoadFilters.StatsType} onChange={(e) => setPostLoadFilters({...postLoadFilters, StatsType: parseInt(e.target.value)})}>
                    <option value={StatsType.BATTING}>Batting</option>
                    <option value={StatsType.PITCHING}>Pitching</option>
                </select>
            </div>
            <div onClick={e => setPtRosterState(PtRosterState.SET_PRELOAD_FILTERS)}>
                <button>Back</button>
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