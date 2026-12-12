using System;
namespace Fixcel25D {
 [Serializable]public sealed class CraftRequirement {public string id,name;public string[] requires;}
 [Serializable]public sealed class CraftRequirements {public CraftRequirement[] entries;}
}
