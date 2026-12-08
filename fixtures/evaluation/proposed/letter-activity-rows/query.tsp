import "@common-query/typespec";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Activity {
    description: string;
  }

  model Plan {
    activities: Activity[];
  }
}

namespace Output {
  @query(Versions.v0_1_0)
  @input(Input.Plan)
  @value(Each<Input.Plan.activities>)
  model Activities
    is {
      @value(Position<Input.Plan.activities, 1, 1, PositionFormat.letter>)
      activityLetter: string;

      @value(Input.Activity.description)
      description: string;
    }[];
}
