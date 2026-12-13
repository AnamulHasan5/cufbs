const RESULTS = [
  { team: "Team Turtle Mafias", placement: "Champion", prize: "BDT 10,000" },
  { team: "Team AlphaStrat", placement: "First runner-up", prize: "BDT 7,000" },
  { team: "Team CULT", placement: "Second runner-up", prize: "BDT 5,000" },
] as const;

const AWARDS = "https://www.facebook.com/photo/?fbid=122137286301465974&set=a.122137286337465974";
const FINALISTS = "https://www.facebook.com/photo/?fbid=122121070107465974&set=a.122104051881465974";

export function BizsphereResults() {
  return (
    <section className="body" aria-labelledby="bizsphere-results-h">
      <h2 id="bizsphere-results-h" className="label">Bizsphere 1.0 results</h2>
      <table className="lb">
        <thead>
          <tr>
            <th scope="col">Placement</th>
            <th scope="col">Team</th>
            <th scope="col" className="num">Prize</th>
          </tr>
        </thead>
        <tbody>
          {RESULTS.map(({ team, placement, prize }) => (
            <tr key={team}>
              <td>{placement}</td>
              <th scope="row">{team}</th>
              <td className="num mono">{prize}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="phead__actions">
        <a className="btn btn--line" href={AWARDS}>Official awards photo</a>
        <a className="btn btn--line" href={FINALISTS}>Finalists announcement</a>
      </div>
    </section>
  );
}
