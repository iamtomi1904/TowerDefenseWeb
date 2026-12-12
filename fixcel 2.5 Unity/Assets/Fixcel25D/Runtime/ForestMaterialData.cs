using System;using System.Collections.Generic;
namespace Fixcel25D {
 [Serializable] public sealed class ForestMaterialData {public string id,materialType;public int side;public float roughness,metalness,focus,motion,emissionPower;public double[] normalScale,normalUvMatrix,color,emission;}
 [Serializable] public sealed class ForestMaterialList {public ForestMaterialData[] entries;}
}
