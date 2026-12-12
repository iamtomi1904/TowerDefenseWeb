// Generated from installed Three.js ShaderChunk. Three.js MIT license.
#ifndef FIXCEL_SOURCE_STANDARD_CORE
#define FIXCEL_SOURCE_STANDARD_CORE
#ifndef FIXCEL_NIGHT_UNIFORM_DEFINED
#define FIXCEL_NIGHT_UNIFORM_DEFINED
float _FixcelNight;
#endif
#define SOURCE_STANDARD_EPSILON 1e-6
#define SOURCE_STANDARD_RECIP_PI .3183098861837907
float pow2(float x){return x*x;}float pow4(float x){float y=x*x;return y*y;}
struct IncidentLight {
	float3 color;
	float3 direction;
	bool visible;
};

struct ReflectedLight {
	float3 directDiffuse;
	float3 directSpecular;
	float3 indirectDiffuse;
	float3 indirectSpecular;
};

struct PhysicalMaterial {

	float3 diffuseColor;
	float3 diffuseContribution;
	float3 specularColor;
	float3 specularColorBlended;

	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	float2 dfg;
	float3 multiScatteringCompensation;









};

float3 BRDF_Lambert( float3 diffuseColor ) {

	return SOURCE_STANDARD_RECIP_PI * diffuseColor;

}

float3 F_Schlick( float3 f0, float f90, float dotVH ) {

	// Original approximation by Christophe Schlick '94
	// float fresnel = pow( 1.0 - dotVH, 5.0 );

	// Optimized variant (presented by Epic at SIGGRAPH '13)
	// https://cdn2.unrealengine.com/Resources/files/2013SiggraphPresentationsNotes-26915738.pdf
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );

	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );

}

float V_GGX_SmithCorrelated( float alpha, float dotNL, float dotNV ) {

	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );

	return 0.5 / max( gv + gl, SOURCE_STANDARD_EPSILON );

}

float D_GGX( float alpha, float dotNH ) {

	float a2 = pow2( alpha );

	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0; // avoid alpha = 0 with dotNH = 1

	return SOURCE_STANDARD_RECIP_PI * a2 / pow2( denom );

}

float3 BRDF_GGX( float3 lightDir, float3 viewDir, float3 normal, PhysicalMaterial material ) {

	float3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 ); // punctual lights need a minimum roughness to show a highlight

	float alpha = pow2( roughness ); // UE4's roughness

	float3 halfDir = normalize( lightDir + viewDir );

	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );

	float3 F = F_Schlick( f0, f90, dotVH );



		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );

		float D = D_GGX( alpha, dotNH );


	return F * ( V * D );

}

void computeMultiscattering( float2 fab, float3 specularColor, float specularF90, inout float3 singleScatter, inout float3 multiScatter ) {


		float3 Fr = specularColor;


	float3 FssEss = Fr * fab.x + specularF90 * fab.y;

	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;

	float3 Favg = Fr + ( 1.0 - Fr ) * 0.047619; // 1/21
	float3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );

	singleScatter += FssEss;
	multiScatter += Fms * Ems;

}

void RE_Direct_Physical( IncidentLight directLight, float3 geometryPosition, float3 geometryNormal, float3 geometryViewDir, float3 geometryClearcoatNormal, PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );

	float3 irradiance = dotNL * directLight.color;



	float3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );


	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;

	// Light reflected by the specular interface is not available to the diffuse layer ( glTF fresnel_mix )
	float3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	float3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );



		float3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );


	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}

void RE_IndirectDiffuse_Physical( float3 irradiance, float3 geometryPosition, float3 geometryNormal, float3 geometryViewDir, float3 geometryClearcoatNormal, PhysicalMaterial material, inout ReflectedLight reflectedLight ) {

	// Energy reflected by the specular lobe is not available to the diffuse layer
	float3 singleScattering = float3(0.0,0.0,0.0);
	float3 multiScattering = float3(0.0,0.0,0.0);


		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );



		float3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );



	reflectedLight.indirectDiffuse += diffuse;

}
#endif
